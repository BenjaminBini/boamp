# BOAMP Automatic Synchronization Feature

## Overview

This feature implements automatic tracking and synchronization of AOs (Appels d'Offres) from the BOAMP API to the local database.

## Key Features

### 1. New "new" Status
- A new status called "new" has been added to track freshly discovered AOs
- AOs automatically fetched from BOAMP API are marked with this status
- Users can then manually change the status to other values (analyzing, in_progress, etc.)

### 2. Automatic Tracking
- All AOs fetched from BOAMP API are automatically tracked in the database
- No manual intervention required for initial tracking

### 3. Periodic Synchronization
- Background job runs every 30 minutes by default
- Fetches all matching AOs from BOAMP API
- Compares with existing database records
- Inserts new AOs with status "new"
- Updates existing AOs if data has changed (preserves existing status)

### 4. Smart Data Comparison
- Detects changes in key AO fields:
  - objet, objetmodif
  - datelimitereponse
  - typeaoachat, famillecible
  - naturemarcheregion, formeprix
  - procedureavisancien, typemarcheordonnance2015
  - adresseweb
  - descripteur, descripteur_code
- Only updates records when actual changes are detected

## Architecture

### Backend Components

#### 1. Database Schema (`server/db.js`)
- `ao_tracking` table with "new" status in CHECK constraint
- Automatic table creation on first server start

#### 2. Sync Job (`server/jobs/syncBOAMP.js`)
- Main sync function: `syncBOAMP()`
- Scheduler function: `scheduleSyncBOAMP(intervalMs)`
- Comparison logic: `hasRecordChanged(oldRecord, newRecord)`
- Database operations: `insertNewAO()`, `updateAO()`

#### 3. API Routes (`server/routes/ao.js`)
- Updated VALID_TAGS array to include "new"
- Manual trigger endpoint: `POST /api/ao/jobs/sync`

#### 4. Server Integration (`server/server.js`)
- Sync scheduler started on server startup
- Graceful shutdown handling for the scheduler

### Frontend Components

#### 1. Type Definitions (`src/services/trackingApi.ts`)
- Updated AOTag type to include "new"

#### 2. Status Labels (`src/utils/statusLabels.ts`)
- Added French label: "Nouveau" for "new" status

#### 3. App Logic (`src/App.tsx`)
- Updated filter logic to show AOs with "new" status in the main table
- Maintains existing workflow for manual status changes

## Usage

### Starting the Server

The sync job starts automatically when the server starts:

```bash
cd server
npm start
```

Output:
```
BOAMP Backend API running on http://localhost:3001
Scheduling BOAMP sync job to run every 1800000ms (30 minutes)
Starting BOAMP sync job...
```

### Manual Trigger

You can manually trigger a sync via API:

```bash
curl -X POST http://localhost:3001/api/ao/jobs/sync
```

Response:
```json
{
  "success": true,
  "totalRecords": 150,
  "inserted": 5,
  "updated": 2,
  "skipped": 143,
  "errors": 0,
  "duration": 1234
}
```

## Configuration

### Sync Interval

Default: 30 minutes (1800000 ms)

To change the interval, edit `server/server.js`:

```javascript
// 15 minutes
const syncBOAMPInterval = scheduleSyncBOAMP(900000);

// 1 hour
const syncBOAMPInterval = scheduleSyncBOAMP(3600000);
```

### BOAMP API Filters

The sync job uses the same filters as the frontend:
- Descripteur codes: 163, 186, 183
- Date filter: Only future deadlines (datelimitereponse >= today)

To modify filters, edit `server/jobs/syncBOAMP.js`, function `buildBOAMPUrl()`.

## Monitoring

### Logs

The sync job logs detailed information:

```
[2025-10-07T10:00:00.000Z] Starting BOAMP sync job...
  - Fetching from: https://boamp-datadila.opendatasoft.com/api/...
  - Fetched 150 AOs from BOAMP API
  - Found 100 tracked AOs in database
  - ✓ Inserted new AO: IDWEB123
  - ↻ Updated AO: IDWEB456 (status: analyzing)
[2025-10-07T10:00:05.000Z] BOAMP sync job completed in 5000ms
  - Inserted: 5 new AOs
  - Updated: 2 existing AOs
  - Skipped: 143 unchanged AOs
```

### Status Check

Check server health and sync status:

```bash
curl http://localhost:3001/health
```

## Workflow

### For New AOs

1. Sync job fetches AO from BOAMP API
2. AO is not in database → Insert with status "new"
3. AO appears in frontend "Nouveaux appels d'offres" section
4. User clicks "Analyser" → Status changes to "analyzing"
5. AO moves to "Analyse en cours" section

### For Existing AOs

1. Sync job fetches AO from BOAMP API
2. AO exists in database → Compare data
3. If data changed → Update record_data (preserve status)
4. If data unchanged → Skip

### Status Transitions

```
new → analyzing → in_progress → won/lost
```

Or:

```
new → analyzing → negative_analysis
```

Note: To remove an AO from tracking, use the discard endpoint which moves it to the blacklist table. See BLACKLIST-SYSTEM.md for details.

## Troubleshooting

### Issue: Sync job not running

**Solution**: Check server logs for errors. Ensure BOAMP API is accessible:
```bash
curl "https://boamp-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/boamp/records?limit=1"
```

### Issue: Too many duplicates

**Solution**: The sync job uses `idweb` as primary key. Duplicates should not occur. Check database integrity:
```bash
sqlite3 server/boamp.db "SELECT idweb, COUNT(*) FROM ao_tracking GROUP BY idweb HAVING COUNT(*) > 1"
```

## Future Enhancements

Possible improvements:
- Add webhook support for real-time updates
- Implement incremental sync (only fetch recent changes)
- Add notification system for new AOs
- Create admin dashboard for sync monitoring
- Add retry logic with exponential backoff
- Support for multiple BOAMP data sources
