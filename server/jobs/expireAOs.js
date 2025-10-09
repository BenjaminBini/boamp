import db from '../db.js';

/**
 * Job to automatically move expired AOs to the blacklist
 *
 * This job:
 * 1. Queries database directly for all tracked AOs with status "new"
 * 2. Examines their record_data JSON to extract datelimitereponse
 * 3. Moves tracked AOs to blacklist if their deadline has passed
 * 4. Optionally checks BOAMP API for untracked expired AOs (best effort)
 *
 * Note: The job no longer relies on BOAMP API for tracked AOs because the API
 * filters out expired AOs (datelimitereponse >= today), making it impossible to
 * detect when tracked "new" AOs have expired.
 */

const BOAMP_API_BASE = 'https://boamp-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/boamp/records';

/**
 * Build the BOAMP API URL with filters
 */
function buildBOAMPUrl() {
  const queryParams = new URLSearchParams();

  // Apply descripteur filter
  const descripteurCodes = ['163', '186', '183'];
  const codes = descripteurCodes.map(code => `"${code}"`).join(', ');
  const descripteurFilter = `descripteur_code in (${codes})`;

  queryParams.set('where', descripteurFilter);
  queryParams.set('limit', '-1'); // -1 means no limit
  queryParams.set('order_by', 'datelimitereponse DESC');

  return `${BOAMP_API_BASE}?${queryParams.toString()}`;
}

/**
 * Get all tracked AO IDs from database
 */
function getTrackedAOIds() {
  return new Promise((resolve, reject) => {
    db.all(
      'SELECT idweb, tag FROM ao_tracking WHERE tag IS NOT NULL',
      [],
      (err, rows) => {
        if (err) {
          reject(err);
        } else {
          // Return a Map with idweb -> tag mapping
          const trackedAOs = new Map(rows.map(row => [row.idweb, row.tag]));
          resolve(trackedAOs);
        }
      }
    );
  });
}

/**
 * Get all tracked AOs with status "new" from database (including their record_data)
 */
function getTrackedNewAOs() {
  return new Promise((resolve, reject) => {
    db.all(
      'SELECT idweb, record_data FROM ao_tracking WHERE tag = ?',
      ['new'],
      (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      }
    );
  });
}

/**
 * Move an AO to the blacklist and remove from tracking
 */
function moveToBlacklist(idweb, record, reason = 'expired') {
  return new Promise((resolve, reject) => {
    const recordData = record ? JSON.stringify(record) : '{}';

    db.serialize(() => {
      // Insert into blacklist
      db.run(
        `INSERT INTO ao_blacklist (idweb, record_data, deleted_at, reason)
         VALUES (?, ?, CURRENT_TIMESTAMP, ?)
         ON CONFLICT(idweb)
         DO UPDATE SET record_data = ?, deleted_at = CURRENT_TIMESTAMP, reason = ?`,
        [idweb, recordData, reason, recordData, reason],
        function(insertErr) {
          if (insertErr) {
            reject(insertErr);
          } else {
            // Remove from tracking
            db.run(
              'DELETE FROM ao_tracking WHERE idweb = ?',
              [idweb],
              function(deleteErr) {
                if (deleteErr) {
                  reject(deleteErr);
                } else {
                  resolve({ idweb, changes: this.changes });
                }
              }
            );
          }
        }
      );
    });
  });
}

/**
 * Main job function to expire AOs
 */
export async function expireAOs() {
  const startTime = Date.now();
  console.log(`[${new Date().toISOString()}] Starting AO expiration job...`);

  try {
    const now = new Date();

    // 1. Get tracked AOs with status "new" directly from database
    const trackedNewAOs = await getTrackedNewAOs();
    console.log(`  - Found ${trackedNewAOs.length} tracked AOs with status "new" in database`);

    // 2. Check which tracked "new" AOs are expired by examining their record_data
    let expiredTrackedCount = 0;
    let successCount = 0;
    let errorCount = 0;
    
    for (const ao of trackedNewAOs) {
      try {
        // Parse record_data JSON to get datelimitereponse
        const recordData = JSON.parse(ao.record_data);
        
        if (!recordData.datelimitereponse) {
          continue; // Skip if no deadline
        }
        
        const deadline = new Date(recordData.datelimitereponse);
        
        if (deadline < now) {
          // This AO is expired, move it to blacklist
          expiredTrackedCount++;
          await moveToBlacklist(ao.idweb, recordData, 'expired');
          successCount++;
          console.log(`  - Moved expired AO ${ao.idweb} to blacklist (deadline: ${recordData.datelimitereponse})`);
        }
      } catch (error) {
        errorCount++;
        console.error(`  - Error processing AO ${ao.idweb}:`, error.message);
      }
    }

    // 3. Optionally: Fetch from BOAMP API to check untracked AOs
    // (This part can still use the API to identify new expired AOs that were never tracked)
    let expiredUntrackedCount = 0;

    try {
      const url = buildBOAMPUrl();

      // Log API call
      const apiCallStart = Date.now();
      console.log(`  - [BOAMP API] Calling: ${url}`);

      const response = await fetch(url);
      const apiCallDuration = Date.now() - apiCallStart;

      console.log(`  - [BOAMP API] Response: ${response.status} ${response.statusText} (${apiCallDuration}ms)`);

      if (response.ok) {
        const data = await response.json();
        const allRecords = data.results || [];
        console.log(`  - [BOAMP API] Fetched ${allRecords.length} AOs from BOAMP API`);

        // Get all tracked AO IDs to identify untracked ones
        const trackedAOs = await getTrackedAOIds();
        
        // Find untracked expired AOs
        for (const record of allRecords) {
          const tag = trackedAOs.get(record.idweb);
          
          // Only process if untracked
          if (!tag) {
            if (!record.datelimitereponse) {
              continue;
            }
            
            const deadline = new Date(record.datelimitereponse);
            
            if (deadline < now) {
              expiredUntrackedCount++;
              await moveToBlacklist(record.idweb, record, 'expired');
              successCount++;
            }
          }
        }
        
        console.log(`  - Found ${expiredUntrackedCount} expired untracked AOs to move to blacklist`);
      } else {
        console.warn(`  - [BOAMP API] Error: ${response.status} ${response.statusText} (skipping untracked AO check)`);
      }
    } catch (apiError) {
      console.warn(`  - [BOAMP API] Failed to fetch (skipping untracked AO check):`, apiError.message);
    }

    const duration = Date.now() - startTime;
    console.log(`[${new Date().toISOString()}] AO expiration job completed in ${duration}ms`);
    console.log(`  - Found ${expiredTrackedCount} expired tracked "new" AOs`);
    console.log(`  - Found ${expiredUntrackedCount} expired untracked AOs`);
    console.log(`  - Successfully moved ${successCount} AOs to blacklist`);
    if (errorCount > 0) {
      console.log(`  - Failed to process ${errorCount} AOs`);
    }

    return {
      success: true,
      trackedNewAOs: trackedNewAOs.length,
      expiredTrackedCount,
      expiredUntrackedCount,
      totalExpired: expiredTrackedCount + expiredUntrackedCount,
      markedDeleted: successCount,
      errors: errorCount,
      duration
    };
  } catch (error) {
    const duration = Date.now() - startTime;
    console.error(`[${new Date().toISOString()}] AO expiration job failed after ${duration}ms:`, error);
    return {
      success: false,
      error: error.message,
      duration
    };
  }
}

/**
 * Schedule the job to run periodically
 * @param {number} intervalMs - Interval in milliseconds
 * @returns {NodeJS.Timeout} Interval ID that can be used to clear the interval
 */
export function scheduleExpireAOs(intervalMs = 3600000) { // Default: 1 hour
  console.log(`[${new Date().toISOString()}] Scheduling AO expiration job to run every ${intervalMs}ms (${intervalMs / 1000 / 60} minutes)`);

  // Run immediately on startup
  expireAOs();

  // Then run periodically
  return setInterval(expireAOs, intervalMs);
}
