import express from 'express';
import db from '../db.js';
import { expireAOs } from '../jobs/expireAOs.js';
import { syncBOAMP } from '../jobs/syncBOAMP.js';

const router = express.Router();

// Valid tag values (codes)
const VALID_TAGS = ['new', 'in_progress', 'negative_analysis', 'analyzing', 'won', 'lost'];

// Helper to parse record data from database row
function parseRecordData(row) {
  if (!row) return null;

  // Parse record_data if it exists
  if (row.record_data) {
    try {
      row.record_data = JSON.parse(row.record_data);
    } catch (e) {
      console.error('Error parsing record_data:', e);
    }
  }

  return row;
}

// GET all tracked AOs
// IMPORTANT: Specific routes must be BEFORE /:idweb route
router.get('/all', (req, res) => {
  db.all(
    'SELECT * FROM ao_tracking WHERE tag IS NOT NULL ORDER BY updated_at DESC',
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      // Parse record_data for each row
      const parsedRows = rows.map(parseRecordData);
      res.json(parsedRows);
    }
  );
});

// DEPRECATED: GET all BOAMP records (with filters applied)
// This endpoint is DEPRECATED and should not be used by the frontend.
// Frontend should use /api/ao/by-tag/:tag instead to fetch AOs from database.
// BOAMP API should only be called by the sync job (syncBOAMP.js).
//
// This endpoint is kept for backward compatibility and manual testing only.
router.get('/records/all', async (req, res) => {
  console.warn('DEPRECATED: /api/ao/records/all endpoint called. Use /api/ao/by-tag/:tag instead.');

  try {
    // Fetch from BOAMP API with filters
    const queryParams = new URLSearchParams();

    // Apply descripteur filter
    const descripteurCodes = ['163', '186', '183'];
    const codes = descripteurCodes.map(code => `"${code}"`).join(', ');
    const descripteurFilter = `descripteur_code in (${codes})`;

    // Apply date filter
    const today = new Date();
    const formattedDate = today.toISOString().split('T')[0];
    const dateFilter = `datelimitereponse >= "${formattedDate}"`;

    queryParams.set('where', `${descripteurFilter} AND ${dateFilter}`);
    queryParams.set('limit', '100'); // API max limit per request
    queryParams.set('order_by', 'datelimitereponse ASC');

    const API_BASE_URL = 'https://boamp-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/boamp/records';

    // Fetch all records with pagination
    const allResults = [];
    let offset = 0;
    let totalCount = 0;

    // First request to get total count
    const firstParams = new URLSearchParams(queryParams);
    firstParams.set('offset', '0');
    const firstUrl = `${API_BASE_URL}?${firstParams.toString()}`;
    const firstResponse = await fetch(firstUrl);

    if (!firstResponse.ok) {
      throw new Error(`BOAMP API error: ${firstResponse.statusText}`);
    }

    const firstData = await firstResponse.json();
    totalCount = firstData.total_count;
    allResults.push(...firstData.results);
    offset += 100;

    // Fetch remaining pages
    while (offset < totalCount) {
      const pageParams = new URLSearchParams(queryParams);
      pageParams.set('offset', String(offset));
      const pageUrl = `${API_BASE_URL}?${pageParams.toString()}`;
      const pageResponse = await fetch(pageUrl);

      if (!pageResponse.ok) {
        throw new Error(`BOAMP API error: ${pageResponse.statusText}`);
      }

      const pageData = await pageResponse.json();
      allResults.push(...pageData.results);
      offset += 100;
    }

    // Get all blacklisted AO IDs and filter them out
    db.all(
      'SELECT idweb FROM ao_blacklist',
      [],
      (err, blacklistedRows) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }

        const blacklistedIds = new Set(blacklistedRows.map(row => row.idweb));

        // Filter out blacklisted AOs from results
        const filteredResults = allResults.filter(record => !blacklistedIds.has(record.idweb));

        res.json({
          total_count: filteredResults.length,
          results: filteredResults
        });
      }
    );
  } catch (error) {
    console.error('Error fetching BOAMP records:', error);
    res.status(500).json({ error: error.message });
  }
});

// DEPRECATED: GET new AOs (from BOAMP API, excluding tracked items)
// This endpoint is DEPRECATED and should not be used by the frontend.
// Frontend should use /api/ao/by-tag/new instead to fetch new AOs from database.
// BOAMP API should only be called by the sync job (syncBOAMP.js).
//
// This endpoint is kept for backward compatibility and manual testing only.
router.get('/new/list', async (req, res) => {
  console.warn('DEPRECATED: /api/ao/new/list endpoint called. Use /api/ao/by-tag/new instead.');
  try {
    const { limit = 20, offset = 0 } = req.query;
    const requestedLimit = parseInt(limit);
    const requestedOffset = parseInt(offset);

    // Fetch from BOAMP API with filters
    const queryParams = new URLSearchParams();

    // Apply descripteur filter
    const descripteurCodes = ['163', '186', '183'];
    const codes = descripteurCodes.map(code => `"${code}"`).join(', ');
    const descripteurFilter = `descripteur_code in (${codes})`;

    // Apply date filter
    const today = new Date();
    const formattedDate = today.toISOString().split('T')[0];
    const dateFilter = `datelimitereponse >= "${formattedDate}"`;

    queryParams.set('where', `${descripteurFilter} AND ${dateFilter}`);
    // Fetch ALL matching records from BOAMP (no pagination at BOAMP level)
    // We'll apply pagination after filtering
    queryParams.set('limit', '-1'); // -1 means no limit in OpenDataSoft API
    queryParams.set('order_by', 'datelimitereponse DESC');

    const url = `https://boamp-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/boamp/records?${queryParams.toString()}`;

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`BOAMP API error: ${response.statusText}`);
    }

    const data = await response.json();

    // Get all tracked AO IDs
    db.all(
      'SELECT idweb FROM ao_tracking WHERE tag IS NOT NULL',
      [],
      (err, trackedRows) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }

        const trackedIds = new Set(trackedRows.map(row => row.idweb));

        // Filter out tracked AOs FIRST
        const allNewRecords = data.results.filter(record => !trackedIds.has(record.idweb));

        // THEN apply pagination to filtered results
        const paginatedRecords = allNewRecords.slice(requestedOffset, requestedOffset + requestedLimit);

        res.json({
          results: paginatedRecords,
          total_count: allNewRecords.length // Total count of filtered items
        });
      }
    );
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET tracking info for a specific AO
router.get('/:idweb', (req, res) => {
  const { idweb } = req.params;

  db.get(
    'SELECT * FROM ao_tracking WHERE idweb = ?',
    [idweb],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (!row) {
        return res.status(404).json({ error: 'AO not found' });
      }
      res.json(parseRecordData(row));
    }
  );
});

// POST set a tag for an AO
router.post('/:idweb/tag', (req, res) => {
  const { idweb } = req.params;
  const { tag, record } = req.body;

  // Validate tag
  if (!tag || !VALID_TAGS.includes(tag)) {
    return res.status(400).json({
      error: 'Invalid tag value',
      validTags: VALID_TAGS
    });
  }

  // Serialize record data if provided
  const recordData = record ? JSON.stringify(record) : null;

  db.run(
    `INSERT INTO ao_tracking (idweb, tag, record_data, updated_at)
     VALUES (?, ?, ?, CURRENT_TIMESTAMP)
     ON CONFLICT(idweb)
     DO UPDATE SET tag = ?, record_data = ?, updated_at = CURRENT_TIMESTAMP`,
    [idweb, tag, recordData, tag, recordData],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      // Return the updated record
      db.get(
        'SELECT * FROM ao_tracking WHERE idweb = ?',
        [idweb],
        (err, row) => {
          if (err) {
            return res.status(500).json({ error: err.message });
          }
          res.json(row);
        }
      );
    }
  );
});

// POST mark an AO as discarded (moves to blacklist)
router.post('/:idweb/discard', (req, res) => {
  const { idweb } = req.params;
  const { record } = req.body;

  // Serialize record data if provided
  const recordData = record ? JSON.stringify(record) : '{}';

  // Start transaction to move AO to blacklist and remove from tracking
  db.serialize(() => {
    // Insert into blacklist
    db.run(
      `INSERT INTO ao_blacklist (idweb, record_data, deleted_at, reason)
       VALUES (?, ?, CURRENT_TIMESTAMP, 'manual')
       ON CONFLICT(idweb)
       DO UPDATE SET record_data = ?, deleted_at = CURRENT_TIMESTAMP, reason = 'manual'`,
      [idweb, recordData, recordData],
      function(insertErr) {
        if (insertErr) {
          return res.status(500).json({ error: insertErr.message });
        }

        // Remove from tracking
        db.run(
          'DELETE FROM ao_tracking WHERE idweb = ?',
          [idweb],
          function(deleteErr) {
            if (deleteErr) {
              return res.status(500).json({ error: deleteErr.message });
            }

            res.json({
              success: true,
              idweb,
              message: 'AO moved to blacklist',
              deletedRows: this.changes
            });
          }
        );
      }
    );
  });
});

// POST set status for an AO
router.post('/:idweb/status', (req, res) => {
  const { idweb } = req.params;
  const { status, record } = req.body;

  // Validate status
  if (!status || !VALID_TAGS.includes(status)) {
    return res.status(400).json({
      error: 'Invalid status value',
      validStatuses: VALID_TAGS
    });
  }

  // Serialize record data if provided
  const recordData = record ? JSON.stringify(record) : null;

  db.run(
    `INSERT INTO ao_tracking (idweb, tag, discarded, record_data, updated_at)
     VALUES (?, ?, 0, ?, CURRENT_TIMESTAMP)
     ON CONFLICT(idweb)
     DO UPDATE SET tag = ?, record_data = ?, updated_at = CURRENT_TIMESTAMP`,
    [idweb, status, recordData, status, recordData],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      // Return the updated record
      db.get(
        'SELECT * FROM ao_tracking WHERE idweb = ?',
        [idweb],
        (err, row) => {
          if (err) {
            return res.status(500).json({ error: err.message });
          }
          res.json(parseRecordData(row));
        }
      );
    }
  );
});

// DELETE remove tracking info (reset to default)
router.delete('/:idweb', (req, res) => {
  const { idweb } = req.params;

  db.run(
    'DELETE FROM ao_tracking WHERE idweb = ?',
    [idweb],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({
        success: true,
        message: 'Tracking info removed',
        deletedRows: this.changes
      });
    }
  );
});

// GET all AOs with a specific tag
router.get('/by-tag/:tag', (req, res) => {
  const { tag } = req.params;

  if (!VALID_TAGS.includes(tag)) {
    return res.status(400).json({
      error: 'Invalid tag value',
      validTags: VALID_TAGS
    });
  }

  db.all(
    'SELECT * FROM ao_tracking WHERE tag = ? ORDER BY updated_at DESC',
    [tag],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      // Parse record_data for each row
      const parsedRows = rows.map(parseRecordData);
      res.json(parsedRows);
    }
  );
});

// GET all discarded AOs
router.get('/discarded/list', (req, res) => {
  db.all(
    'SELECT * FROM ao_tracking WHERE discarded = 1 ORDER BY updated_at DESC',
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      // Parse record_data for each row
      const parsedRows = rows.map(parseRecordData);
      res.json(parsedRows);
    }
  );
});

// GET all blacklisted AOs
router.get('/blacklist', (req, res) => {
  db.all(
    'SELECT * FROM ao_blacklist ORDER BY deleted_at DESC',
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      // Parse record_data for each row
      const parsedRows = rows.map(row => {
        if (row.record_data) {
          try {
            row.record_data = JSON.parse(row.record_data);
          } catch (e) {
            console.error('Error parsing record_data:', e);
          }
        }
        return row;
      });
      res.json(parsedRows);
    }
  );
});

// GET restorable blacklisted AOs (those with future deadlines)
router.get('/blacklist/restorable', (req, res) => {
  db.all(
    'SELECT * FROM ao_blacklist ORDER BY deleted_at DESC',
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      // Parse record_data and filter by future due dates
      const now = new Date();
      const parsedRows = rows
        .map(row => {
          if (row.record_data) {
            try {
              row.record_data = JSON.parse(row.record_data);
            } catch (e) {
              console.error('Error parsing record_data:', e);
            }
          }
          return row;
        })
        .filter(row => {
          if (row.record_data && row.record_data.datelimitereponse) {
            const dueDate = new Date(row.record_data.datelimitereponse);
            return dueDate > now;
          }
          return false;
        });

      res.json(parsedRows);
    }
  );
});

// DELETE permanently remove from blacklist
router.delete('/blacklist/:idweb', (req, res) => {
  const { idweb } = req.params;

  db.run(
    'DELETE FROM ao_blacklist WHERE idweb = ?',
    [idweb],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({
        success: true,
        message: 'AO permanently removed from blacklist',
        deletedRows: this.changes
      });
    }
  );
});

// POST restore an AO from blacklist (only if deadline is in the future)
router.post('/restore/:idweb', (req, res) => {
  const { idweb } = req.params;

  // First, get the blacklisted AO
  db.get(
    'SELECT * FROM ao_blacklist WHERE idweb = ?',
    [idweb],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (!row) {
        return res.status(404).json({ error: 'AO not found in blacklist' });
      }

      // Parse record data to check deadline
      let recordData;
      try {
        recordData = JSON.parse(row.record_data);
      } catch (e) {
        return res.status(500).json({ error: 'Invalid record data' });
      }

      // Check if deadline is in the future
      if (!recordData.datelimitereponse) {
        return res.status(400).json({ error: 'AO has no deadline' });
      }

      const deadline = new Date(recordData.datelimitereponse);
      const now = new Date();

      if (deadline <= now) {
        return res.status(400).json({
          error: 'Cannot restore AO with past deadline',
          deadline: recordData.datelimitereponse
        });
      }

      // Deadline is in the future, proceed with restore
      db.serialize(() => {
        // Insert back into ao_tracking with status 'new'
        db.run(
          `INSERT INTO ao_tracking (idweb, tag, discarded, record_data, created_at, updated_at)
           VALUES (?, 'new', 0, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
           ON CONFLICT(idweb)
           DO UPDATE SET tag = 'new', discarded = 0, record_data = ?, updated_at = CURRENT_TIMESTAMP`,
          [idweb, row.record_data, row.record_data],
          function(insertErr) {
            if (insertErr) {
              return res.status(500).json({ error: insertErr.message });
            }

            // Remove from blacklist
            db.run(
              'DELETE FROM ao_blacklist WHERE idweb = ?',
              [idweb],
              function(deleteErr) {
                if (deleteErr) {
                  return res.status(500).json({ error: deleteErr.message });
                }

                res.json({
                  success: true,
                  idweb,
                  message: 'AO restored from blacklist',
                  record_data: recordData
                });
              }
            );
          }
        );
      });
    }
  );
});

// POST manually trigger the AO expiration job
router.post('/jobs/expire', async (req, res) => {
  try {
    console.log('Manual trigger of AO expiration job requested');
    const result = await expireAOs();
    res.json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST manually trigger the BOAMP sync job
router.post('/jobs/sync', async (req, res) => {
  try {
    console.log('Manual trigger of BOAMP sync job requested');
    const result = await syncBOAMP();
    res.json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;
