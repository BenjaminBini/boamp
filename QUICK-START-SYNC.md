# Quick Start Guide: BOAMP Automatic Sync

## For Existing Installations

If you already have the BOAMP application running:

### Step 1: Stop the Server
```bash
# Press Ctrl+C in the terminal where server is running
```

### Step 2: Run Database Migration
```bash
cd server
npm run migrate
```

Expected output: "Migration completed successfully!"

### Step 3: Restart Server
```bash
npm start
```

The sync will run automatically every 30 minutes.

### Step 4: Test Sync (Optional)
```bash
# In a new terminal
curl -X POST http://localhost:3001/api/ao/jobs/sync
```

## For New Installations

### Step 1: Install Dependencies
```bash
# Backend
cd server
npm install

# Frontend
cd ..
npm install
```

### Step 2: Start Backend
```bash
cd server
npm start
```

The sync will run immediately on startup, then every 30 minutes.

### Step 3: Start Frontend
```bash
# In a new terminal
npm run dev
```

Open http://localhost:5173 in your browser.

## Quick Commands

```bash
# Test sync manually (without starting server)
cd server && npm run test:sync

# Trigger sync manually (with server running)
curl -X POST http://localhost:3001/api/ao/jobs/sync

# View new AOs in database
sqlite3 server/boamp.db "SELECT idweb, tag, created_at FROM ao_tracking WHERE tag='new' LIMIT 10"

# View all AOs by status
curl http://localhost:3001/api/ao/by-tag/new

# Check sync logs
# Look for lines starting with "[timestamp] Starting BOAMP sync job..."
```

## What Happens Automatically

1. **Server Startup**: Sync runs immediately
2. **Every 30 Minutes**: Sync runs again
3. **New AOs**: Automatically added with status "new"
4. **Changed AOs**: Automatically updated (status preserved)
5. **Frontend**: Shows "new" AOs in "Nouveaux appels d'offres" section

## Status Flow

```
New AO from BOAMP
      ↓
Status: "new" (automatic)
      ↓
User clicks "Analyser"
      ↓
Status: "analyzing"
      ↓
User moves to response
      ↓
Status: "in_progress"
      ↓
Final outcome: "won" or "lost"
```

## Troubleshooting

### Sync Not Running?
Check server logs for errors. Look for:
```
Scheduling BOAMP sync job to run every 1800000ms (30 minutes)
```

### No New AOs?
- Check BOAMP API is accessible:
  ```bash
  curl "https://boamp-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/boamp/records?limit=1"
  ```
- All AOs might already be tracked

### Migration Failed?
- Make sure server is stopped
- Run migration again: `npm run migrate`
- Check database file permissions

### Frontend Not Showing New AOs?
- Refresh the page (Ctrl+R or Cmd+R)
- Check browser console for errors
- Verify backend is running

## Configuration

### Change Sync Interval

Edit `server/server.js`, line ~56:

```javascript
// Current: 30 minutes
const syncBOAMPInterval = scheduleSyncBOAMP(1800000);

// Change to 15 minutes
const syncBOAMPInterval = scheduleSyncBOAMP(900000);

// Change to 1 hour
const syncBOAMPInterval = scheduleSyncBOAMP(3600000);
```

Then restart the server.

## Documentation

- **Full Feature Guide**: `server/SYNC-FEATURE.md`
- **Implementation Details**: `IMPLEMENTATION-SUMMARY.md`
- **This Quick Guide**: `QUICK-START-SYNC.md`

## Support

Check logs and documentation. All sync operations are logged with timestamps and statistics.
