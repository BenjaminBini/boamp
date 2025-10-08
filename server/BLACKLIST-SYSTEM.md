# AO Blacklist System

## Overview

The blacklist system provides a way to permanently exclude Appels d'Offres (AOs) from tracking without losing their data. This replaces the previous "deleted" status approach with a separate `ao_blacklist` table.

## Architecture

### Database Tables

#### `ao_blacklist`
Stores blacklisted AOs with full record data for potential restoration.

```sql
CREATE TABLE ao_blacklist (
  idweb TEXT PRIMARY KEY,
  record_data TEXT NOT NULL,      -- JSON string of full AO data
  deleted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  reason TEXT CHECK(reason IN ('expired', 'manual'))
);
```

**Indexes:**
- `idx_blacklist_reason` on `reason` column for faster filtering

#### `ao_tracking`
Main tracking table for active AOs.

```sql
CREATE TABLE ao_tracking (
  idweb TEXT PRIMARY KEY,
  tag TEXT CHECK(tag IN ('new', 'in_progress', 'negative_analysis', 'analyzing', 'won', 'lost')),
  discarded INTEGER DEFAULT 0 CHECK(discarded IN (0, 1)),
  record_data TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## API Endpoints

### Blacklist Management

#### `GET /api/ao/blacklist`
Get all blacklisted AOs.

**Response:**
```json
[
  {
    "idweb": "12345",
    "record_data": { /* full BOAMP record */ },
    "deleted_at": "2025-01-15T10:30:00Z",
    "reason": "manual"
  }
]
```

#### `GET /api/ao/blacklist/restorable`
Get blacklisted AOs with future deadlines (eligible for restoration).

**Response:** Same as above, but filtered to only include AOs with `datelimitereponse` in the future.

#### `DELETE /api/ao/blacklist/:idweb`
Permanently remove an AO from the blacklist.

**Response:**
```json
{
  "success": true,
  "message": "AO permanently removed from blacklist",
  "deletedRows": 1
}
```

### Restoration

#### `POST /api/ao/restore/:idweb`
Restore a blacklisted AO back to tracking with status 'new'.

**Validation:**
- AO must exist in blacklist
- AO must have a future deadline (`datelimitereponse > now`)

**Response:**
```json
{
  "success": true,
  "idweb": "12345",
  "message": "AO restored from blacklist",
  "record_data": { /* full BOAMP record */ }
}
```

**Error Response (past deadline):**
```json
{
  "error": "Cannot restore AO with past deadline",
  "deadline": "2024-12-31"
}
```

### Existing Endpoints (Updated)

#### `POST /api/ao/:idweb/discard`
Moves AO to blacklist for permanent exclusion from tracking.

**Behavior:**
1. Inserts AO into `ao_blacklist` with reason='manual'
2. Removes AO from `ao_tracking`

#### `POST /api/ao/:idweb/status`
Updates the status of an AO in tracking.

## Automatic Jobs

### Expiration Job (`expireAOs.js`)

**Frequency:** Hourly (configurable)

**Behavior:**
1. Queries all tracked AOs with status 'new'
2. Checks deadline (`datelimitereponse`) from `record_data`
3. Moves expired AOs to blacklist with reason='expired'
4. Optionally checks BOAMP API for untracked expired AOs

**Function:** `moveToBlacklist(idweb, record, reason)`

### Sync Job (`syncBOAMP.js`)

**Frequency:** Every 30 minutes (configurable)

**Behavior:**
1. Fetches AOs from BOAMP API matching filters
2. Gets blacklisted IDs from database
3. For each API record:
   - **If blacklisted:** Skip (do not re-insert)
   - **If new:** Insert with status 'new'
   - **If exists:** Update if data changed

**New Function:** `getBlacklistedIds()` returns a Set of blacklisted idwebs

## Frontend Integration

### TypeScript Types

```typescript
export type AOTag = 'new' | 'in_progress' | 'negative_analysis' | 'analyzing' | 'won' | 'lost';

export interface BlacklistedAO {
  idweb: string;
  record_data: BOAMPRecord;
  deleted_at: string;
  reason: 'expired' | 'manual';
}
```

### API Functions

```typescript
// Fetch blacklisted AOs
const blacklisted = await getBlacklistedAOs();

// Fetch restorable AOs
const restorable = await getRestorableBlacklistedAOs();

// Restore an AO
await restoreAO(idweb);

// Permanently remove from blacklist
await permanentlyRemoveFromBlacklist(idweb);

// Discard an AO (moves to blacklist)
await discardAO(idweb, record);
```

## Benefits

1. **Data Preservation:** Full AO data is preserved in blacklist for potential restoration
2. **Clean Separation:** Blacklisted items don't clutter the main tracking table
3. **Restore Capability:** AOs accidentally discarded can be restored if deadline hasn't passed
4. **Audit Trail:** Blacklist includes deletion timestamp and reason
5. **Sync Protection:** Blacklisted AOs won't be re-inserted during sync
6. **Type Safety:** Clean separation between active tracking and blacklist states

## Best Practices

1. **Regular Cleanup:** Periodically review blacklist and permanently remove old AOs
2. **Restoration Window:** Only restore AOs if there's sufficient time before deadline
3. **Reason Tracking:** Use appropriate reason ('expired' vs 'manual') for better analytics
4. **Backup:** Always backup database before bulk operations on blacklist
5. **UI Notifications:** Inform users when AOs are automatically moved to blacklist

## Troubleshooting

### AO keeps reappearing after discarding
- Check if sync job is running
- Verify AO is in blacklist: `SELECT * FROM ao_blacklist WHERE idweb = 'xxx'`
- Ensure sync job is checking blacklist before inserting

### Cannot restore AO
- Verify deadline is in the future
- Check if AO exists in blacklist
- Review error message for specific validation failure

### Database corruption
- Restore from backup if available
- Check database integrity with SQLite tools
- Ensure no connections to database during initialization
