import db from '../db.js';

/**
 * Job to automatically sync AOs from BOAMP API to the database
 *
 * This job:
 * 1. Fetches all AOs from BOAMP API that match our filters
 * 2. For each AO:
 *    - If in blacklist → Skip (do not re-insert)
 *    - If NOT in database → Add with status "new"
 *    - If already in database → Update if any data has changed (keep existing status)
 */

const BOAMP_API_BASE = 'https://boamp-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/boamp/records';

/**
 * Build the BOAMP API URL with filters
 */
function buildBOAMPUrl(offset = 0, limit = 100) {
  const queryParams = new URLSearchParams();

  // Apply descripteur filter
  const descripteurCodes = ['163', '186', '183'];
  const codes = descripteurCodes.map(code => `"${code}"`).join(', ');
  const descripteurFilter = `descripteur_code in (${codes})`;

  // Apply date filter - only future deadlines
  const today = new Date();
  const formattedDate = today.toISOString().split('T')[0];
  const dateFilter = `datelimitereponse >= "${formattedDate}"`;

  queryParams.set('where', `${descripteurFilter} AND ${dateFilter}`);
  queryParams.set('limit', limit.toString());
  queryParams.set('offset', offset.toString());
  queryParams.set('order_by', 'datelimitereponse DESC');

  return `${BOAMP_API_BASE}?${queryParams.toString()}`;
}

/**
 * Get all tracked AOs from database
 * Returns a Map of idweb -> record data for easy lookup
 */
function getTrackedAOs() {
  return new Promise((resolve, reject) => {
    db.all(
      'SELECT * FROM ao_tracking',
      [],
      (err, rows) => {
        if (err) {
          reject(err);
        } else {
          const trackedMap = new Map();
          rows.forEach(row => {
            // Parse record_data if it exists
            if (row.record_data) {
              try {
                row.record_data = JSON.parse(row.record_data);
              } catch (e) {
                console.error(`Error parsing record_data for ${row.idweb}:`, e);
              }
            }
            trackedMap.set(row.idweb, row);
          });
          resolve(trackedMap);
        }
      }
    );
  });
}

/**
 * Get all blacklisted AO IDs from database
 * Returns a Set of blacklisted idwebs for easy lookup
 */
function getBlacklistedIds() {
  return new Promise((resolve, reject) => {
    db.all(
      'SELECT idweb FROM ao_blacklist',
      [],
      (err, rows) => {
        if (err) {
          reject(err);
        } else {
          const blacklistedIds = new Set(rows.map(row => row.idweb));
          resolve(blacklistedIds);
        }
      }
    );
  });
}

/**
 * Compare two AO records to detect changes
 * Returns true if the records are different
 */
function hasRecordChanged(oldRecord, newRecord) {
  // Compare key fields that might change
  const fieldsToCompare = [
    'objet',
    'objetmodif',
    'datelimitereponse',
    'typeaoachat',
    'famillecible',
    'naturemarcheregion',
    'formeprix',
    'procedureavisancien',
    'typemarcheordonnance2015',
    'adresseweb',
    'descripteur',
    'descripteur_code'
  ];

  for (const field of fieldsToCompare) {
    const oldValue = oldRecord[field];
    const newValue = newRecord[field];

    // Handle array fields (like descripteur_code)
    if (Array.isArray(oldValue) && Array.isArray(newValue)) {
      if (JSON.stringify(oldValue.sort()) !== JSON.stringify(newValue.sort())) {
        return true;
      }
    } else if (oldValue !== newValue) {
      return true;
    }
  }

  return false;
}

/**
 * Insert a new AO with status "new"
 */
function insertNewAO(idweb, record) {
  return new Promise((resolve, reject) => {
    const recordData = JSON.stringify(record);

    db.run(
      `INSERT INTO ao_tracking (idweb, tag, discarded, record_data, created_at, updated_at)
       VALUES (?, 'new', 0, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
      [idweb, recordData],
      function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ idweb, action: 'inserted' });
        }
      }
    );
  });
}

/**
 * Update an existing AO's record data (preserving its status)
 */
function updateAO(idweb, record) {
  return new Promise((resolve, reject) => {
    const recordData = JSON.stringify(record);

    db.run(
      `UPDATE ao_tracking
       SET record_data = ?, updated_at = CURRENT_TIMESTAMP
       WHERE idweb = ?`,
      [recordData, idweb],
      function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ idweb, action: 'updated', changes: this.changes });
        }
      }
    );
  });
}

/**
 * Main job function to sync AOs from BOAMP
 */
export async function syncBOAMP() {
  const startTime = Date.now();
  console.log(`[${new Date().toISOString()}] Starting BOAMP sync job...`);

  try {
    // 1. Fetch all AOs from BOAMP API with pagination
    console.log(`  - Fetching AOs from BOAMP API...`);
    
    const PAGE_SIZE = 100;
    let allRecords = [];
    let offset = 0;
    let totalCount = 0;
    let hasMore = true;

    while (hasMore) {
      const url = buildBOAMPUrl(offset, PAGE_SIZE);

      // Log API call
      const apiCallStart = Date.now();
      console.log(`  - [BOAMP API] Calling: ${url}`);

      const response = await fetch(url);
      const apiCallDuration = Date.now() - apiCallStart;

      console.log(`  - [BOAMP API] Response: ${response.status} ${response.statusText} (${apiCallDuration}ms)`);

      if (!response.ok) {
        console.error(`  - [BOAMP API] Error: ${response.status} ${response.statusText}`);
        throw new Error(`BOAMP API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      const records = data.results || [];
      totalCount = data.total_count || 0;

      allRecords = allRecords.concat(records);
      offset += PAGE_SIZE;

      console.log(`  - [BOAMP API] Fetched ${records.length} records (Total: ${allRecords.length}/${totalCount})`);

      // Stop if we've fetched all records or got less than PAGE_SIZE (last page)
      hasMore = records.length === PAGE_SIZE && allRecords.length < totalCount;
    }

    console.log(`  - Completed fetching ${allRecords.length} AOs from BOAMP API`);

    // 2. Get all tracked AOs from database
    const trackedAOs = await getTrackedAOs();
    console.log(`  - Found ${trackedAOs.size} tracked AOs in database`);

    // 3. Get all blacklisted AO IDs
    const blacklistedIds = await getBlacklistedIds();
    console.log(`  - Found ${blacklistedIds.size} blacklisted AOs`);

    // 4. Process each AO from the API
    let insertedCount = 0;
    let updatedCount = 0;
    let skippedCount = 0;
    let blacklistedCount = 0;
    let errorCount = 0;

    for (const record of allRecords) {
      const idweb = record.idweb;

      if (!idweb) {
        console.warn('  - Skipping record without idweb');
        continue;
      }

      try {
        // Check if AO is blacklisted
        if (blacklistedIds.has(idweb)) {
          blacklistedCount++;
          continue; // Skip blacklisted AOs
        }

        const existingAO = trackedAOs.get(idweb);

        if (!existingAO) {
          // New AO - insert with status "new"
          await insertNewAO(idweb, record);
          insertedCount++;

          if (insertedCount <= 5) {
            console.log(`  - ✓ Inserted new AO: ${idweb}`);
          }
        } else {
          // AO exists - check if data has changed
          const oldRecordData = existingAO.record_data;

          if (oldRecordData && hasRecordChanged(oldRecordData, record)) {
            // Data has changed - update (preserving status)
            await updateAO(idweb, record);
            updatedCount++;

            if (updatedCount <= 5) {
              console.log(`  - ↻ Updated AO: ${idweb} (status: ${existingAO.tag})`);
            }
          } else {
            // No changes - skip
            skippedCount++;
          }
        }
      } catch (error) {
        errorCount++;
        console.error(`  - ✗ Error processing AO ${idweb}:`, error.message);
      }
    }

    const duration = Date.now() - startTime;
    console.log(`[${new Date().toISOString()}] BOAMP sync job completed in ${duration}ms`);
    console.log(`  - Inserted: ${insertedCount} new AOs`);
    console.log(`  - Updated: ${updatedCount} existing AOs`);
    console.log(`  - Skipped: ${skippedCount} unchanged AOs`);
    console.log(`  - Blacklisted: ${blacklistedCount} AOs (not synced)`);
    if (errorCount > 0) {
      console.log(`  - Errors: ${errorCount}`);
    }

    return {
      success: true,
      totalRecords: allRecords.length,
      inserted: insertedCount,
      updated: updatedCount,
      skipped: skippedCount,
      blacklisted: blacklistedCount,
      errors: errorCount,
      duration
    };
  } catch (error) {
    const duration = Date.now() - startTime;
    console.error(`[${new Date().toISOString()}] BOAMP sync job failed after ${duration}ms:`, error);
    return {
      success: false,
      error: error.message,
      duration
    };
  }
}

/**
 * Schedule the sync job to run periodically
 * @param {number} intervalMs - Interval in milliseconds (default: 30 minutes)
 * @returns {NodeJS.Timeout} Interval ID that can be used to clear the interval
 */
export function scheduleSyncBOAMP(intervalMs = 1800000) { // Default: 30 minutes
  console.log(`[${new Date().toISOString()}] Scheduling BOAMP sync job to run every ${intervalMs}ms (${intervalMs / 1000 / 60} minutes)`);

  // Run immediately on startup
  syncBOAMP();

  // Then run periodically
  return setInterval(syncBOAMP, intervalMs);
}
