# Database-Only Frontend Refactoring

**Date**: 2025-10-08
**Status**: Completed

## Overview

This document describes the refactoring of the BOAMP Viewer application to ensure the frontend only displays AOs from the database and never fetches directly from the BOAMP API. The BOAMP API is now exclusively called by the backend sync job.

## Problem Statement

**Before Refactoring:**
- Frontend called `/api/ao/records/all` which fetched data directly from BOAMP API
- This created inconsistencies between displayed data and database state
- Made it difficult to track which AOs were actually being monitored
- The distinction between "tracked" and "untracked" AOs was confusing

**After Refactoring:**
- Frontend only displays AOs from the `ao_tracking` table
- All displayed AOs are tracked in the database
- BOAMP API is only called during the 30-minute sync job
- Clear separation of concerns: sync job handles API, frontend displays database

## Changes Made

### 1. Frontend Changes

#### `/src/App.tsx`
**Changes:**
- Removed `fetchAllBOAMPRecords()` function calls
- Removed import of `boampApi` service
- Changed from fetching all records + tracking to fetching records by tag
- Now uses `getAOsByTag()` to fetch AOs organized by status
- Stores AOs in separate state arrays by tag: `newRecords`, `analyzingRecords`, `inProgressRecords`
- Updated `handleSetStatus()` to reload data after changes
- Added `handleDiscardAO()` to move AOs to blacklist (instead of "deleted" status)
- Changed delete button to call `discardAO()` API

**Key Code Changes:**
```typescript
// OLD: Fetching from BOAMP API
const response = await fetchAllBOAMPRecords();
setAllRecords(response.results);

// NEW: Fetching from database by tag
const [newAOs, analyzingAOs, inProgressAOs] = await Promise.all([
  getAOsByTag('new'),
  getAOsByTag('analyzing'),
  getAOsByTag('in_progress'),
]);
```

#### `/src/services/boampApi.ts`
**Status:** DELETED
This file was removed as it's no longer needed. The frontend no longer calls the BOAMP API directly.

#### `/src/hooks/useAOTable.ts`
**Changes:**
- Updated `handleDelete()` to call `/api/ao/:idweb/discard` instead of setting status to "deleted"
- Fixed TypeScript error by removing invalid "deleted" AOTag

### 2. Backend Changes

#### `/server/routes/ao.js`

**Deprecated Endpoints:**

1. **`GET /api/ao/records/all`** (line 50)
   - Marked as DEPRECATED with warning log
   - Still functional for backward compatibility and manual testing
   - Frontend should use `/api/ao/by-tag/:tag` instead
   - Logs deprecation warning when called

2. **`GET /api/ao/new/list`** (line 141)
   - Marked as DEPRECATED with warning log
   - Still functional for backward compatibility and manual testing
   - Frontend should use `/api/ao/by-tag/new` instead
   - Logs deprecation warning when called

**Primary Endpoints for Frontend:**

- **`GET /api/ao/by-tag/:tag`** (line 360)
  - Returns AOs from database with specified tag
  - Valid tags: 'new', 'in_progress', 'negative_analysis', 'analyzing', 'won', 'lost'
  - This is now the RECOMMENDED endpoint for frontend

- **`GET /api/ao/all`** (line 29)
  - Returns all tracked AOs from database
  - Used by frontend to get tracking info

- **`POST /api/ao/:idweb/discard`** (line 266)
  - Moves AO to blacklist
  - Removes from tracking table
  - Used when user wants to permanently hide an AO

### 3. Data Flow Architecture

#### New Data Flow:

```
┌─────────────────────────────────────────────────────────────┐
│                      BOAMP API                               │
│         (boamp-datadila.opendatasoft.com)                   │
└────────────────────┬────────────────────────────────────────┘
                     │
                     │ Called every 30 minutes
                     │
        ┌────────────▼────────────┐
        │   Sync Job              │
        │   (syncBOAMP.js)        │
        │                         │
        │   - Fetches new AOs     │
        │   - Updates existing    │
        │   - Adds with tag='new' │
        └────────────┬────────────┘
                     │
                     ▼
        ┌────────────────────────┐
        │   Database             │
        │   (ao_tracking table)  │
        │                        │
        │   - idweb              │
        │   - tag (new, etc.)    │
        │   - record_data (JSON) │
        │   - created_at         │
        │   - updated_at         │
        └────────────┬───────────┘
                     │
                     │ Frontend queries
                     │
        ┌────────────▼────────────┐
        │   Frontend              │
        │   (React App)           │
        │                         │
        │   GET /api/ao/by-tag/new│
        │   GET /api/ao/by-tag/...│
        └─────────────────────────┘
```

#### Status Tags:

1. **`new`** - Newly discovered AOs from sync job
2. **`analyzing`** - User is reviewing the AO
3. **`in_progress`** - User is preparing a response
4. **`negative_analysis`** - User decided not to respond
5. **`won`** - User won the contract
6. **`lost`** - User lost the contract

#### Blacklist Flow:

```
User clicks "Delete" → discardAO() → POST /api/ao/:idweb/discard
                                              │
                                              ├─ Insert into ao_blacklist
                                              └─ Delete from ao_tracking
```

### 4. Job Responsibilities

#### Sync Job (`/server/jobs/syncBOAMP.js`)
**Runs:** Every 30 minutes
**Purpose:**
- Fetch all AOs from BOAMP API matching filters
- For each AO:
  - If in blacklist → Skip
  - If NOT in database → Add with status "new"
  - If already in database → Update if data changed (keep existing status)

**BOAMP API Usage:** YES ✓ (Primary caller)

#### Expire Job (`/server/jobs/expireAOs.js`)
**Runs:** Every hour
**Purpose:**
- Check tracked "new" AOs in database for expired deadlines
- Move expired AOs to blacklist
- Optionally check BOAMP API for untracked expired AOs

**BOAMP API Usage:** YES (Secondary - for untracked AOs only)

## Migration Guide

### For Developers

If you have local modifications or branches, here's how to update:

1. **Remove any direct BOAMP API calls from frontend**
   ```typescript
   // OLD - Don't use
   import { fetchAllBOAMPRecords } from './services/boampApi';
   const response = await fetchAllBOAMPRecords();

   // NEW - Use instead
   import { getAOsByTag } from './services/trackingApi';
   const newAOs = await getAOsByTag('new');
   ```

2. **Update status handling**
   ```typescript
   // OLD - Don't use "deleted" status
   await setAOStatus(idweb, "deleted", record);

   // NEW - Use discardAO to move to blacklist
   await discardAO(idweb, record);
   ```

3. **Fetch AOs by tag instead of all records**
   ```typescript
   // OLD
   const allRecords = await fetchAllBOAMPRecords();
   const newRecords = allRecords.filter(r => !tracked.has(r.idweb));

   // NEW
   const newRecords = await getAOsByTag('new');
   ```

### Testing the Refactoring

1. **Start the backend:**
   ```bash
   cd server
   node server.js
   ```

2. **Start the frontend:**
   ```bash
   npm run dev
   ```

3. **Verify behavior:**
   - Frontend should display AOs organized by tag
   - "Nouveaux appels d'offres" shows AOs with tag='new'
   - "Analyse en cours" shows AOs with tag='analyzing'
   - "Réponse en cours" shows AOs with tag='in_progress'
   - Clicking "Analyser" moves AO from "new" to "analyzing"
   - Clicking "×" (delete) moves AO to blacklist
   - No direct BOAMP API calls from frontend (check Network tab)

4. **Verify sync job:**
   ```bash
   # Trigger manual sync
   curl -X POST http://localhost:3001/api/ao/jobs/sync

   # Check database
   sqlite3 server/boamp.db "SELECT COUNT(*), tag FROM ao_tracking GROUP BY tag;"
   ```

## Benefits

1. **Single Source of Truth**: Database is the only source for displayed AOs
2. **Better Performance**: No expensive BOAMP API calls on every page load
3. **Consistent State**: No discrepancies between API and database
4. **Clearer Architecture**: Clear separation between data sync and display
5. **Better UX**: Faster page loads, no waiting for BOAMP API
6. **Easier Debugging**: All displayed data is in database

## Backward Compatibility

The deprecated endpoints (`/api/ao/records/all` and `/api/ao/new/list`) are still available for:
- Manual testing
- Backward compatibility with any external tools
- Gradual migration period

They log deprecation warnings when called.

## Future Improvements

1. **Remove deprecated endpoints** after migration period
2. **Add database indices** for faster tag-based queries
3. **Implement real-time updates** using WebSockets when sync job runs
4. **Add pagination** for large result sets in database queries
5. **Add caching layer** for frequently accessed tag queries

## Files Modified

### Frontend
- `/src/App.tsx` - Refactored to use database-only endpoints
- `/src/hooks/useAOTable.ts` - Updated delete handling
- `/src/services/boampApi.ts` - DELETED

### Backend
- `/server/routes/ao.js` - Deprecated endpoints, added warnings

### Documentation
- `/REFACTORING-DATABASE-ONLY.md` - This file (NEW)

## Rollback Plan

If issues arise, you can temporarily revert by:

1. Restore `/src/services/boampApi.ts` from git history
2. Revert `/src/App.tsx` to previous version
3. The backend endpoints are still functional (deprecated but working)

However, this is NOT recommended as it reintroduces the architectural issues.

## Contact

For questions or issues related to this refactoring, please:
1. Check this document first
2. Review the code comments in modified files
3. Check git history for detailed change log
4. Contact the development team

---

**Last Updated**: 2025-10-08
**Refactoring Completed By**: Claude Code Assistant
