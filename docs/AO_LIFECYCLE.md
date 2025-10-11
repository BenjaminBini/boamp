# AO Lifecycle in BOAMP Viewer

This document describes the complete lifecycle of an Appel d'Offres (AO) from the BOAMP API within our application, including all possible states and state transitions.

## Overview

AOs (Appels d'Offres) flow through our system from the BOAMP OpenDataSoft API into our tracking database, where users can categorize and manage them through various states in a kanban-style interface. The system also includes automatic state management for expired AOs.

---

## Status Flow

**System Flow:**

```
BOAMP API → new → [TRACKING SYSTEM] → discarded storage
```

**Tracking State Machine:**

```
analyzing → in_progress → won/lost
     ↓
  no_go

Note: From any tracking state, AOs can be discarded (moved to separate storage)
```

### Status Definitions

- **new**: Entry point into tracking system (first interaction with AO from BOAMP API)
- **analyzing**: AOs under evaluation for relevance/fit
- **in_progress**: AOs being actively pursued (proposal preparation)
- **no_go**: AOs determined not worth pursuing (from analyzing stage)
- **won**: Successfully awarded contracts (from in_progress stage)
- **lost**: Unsuccessful bids (from in_progress stage)

## State Diagram

```mermaid
stateDiagram-v2
    [*] --> BOAMP_API: System fetches AOs
    BOAMP_API --> TrackingSystem: AOs enter tracking via sync job

    state TrackingSystem {
        direction LR
        [*] --> New: Auto-assigned by sync job only

        New --> Analyzing: User clicks "Analyze"

        Analyzing --> InProgress: User clicks "Start"
        Analyzing --> NoGo: User clicks "No Go"

        InProgress --> Won: User clicks "Won"
        InProgress --> Lost: User clicks "Lost"
    }

    TrackingSystem --> DiscardedStorage: User clicks "Discard" (moved to separate storage)

    note right of TrackingSystem
        All visible AO states
        Stored in ao_tracking table
        Entry point is "New" state via sync
    end note

    note right of DiscardedStorage
        Final state
        Separate from active tracking
        Cannot be recovered
    end note
```

---

## States

### 1. **New** (`new`)

- **Description**: Entry point into tracking system - AO has been processed by sync job
- **Characteristics**:
  - Stored in `ao_tracking` table with `tag = 'new'`
  - Visible in the "New AOs" list in the UI
  - Contains cached BOAMP record data
  - Created automatically by sync job only
- **Database**: `tag = 'new'`

### 2. **In Progress** (`in_progress`)

- **Description**: AO is being actively worked on
- **Use Case**: User is preparing a response, gathering information, or actively pursuing the opportunity
- **Database**: `tag = 'in_progress'`

### 3. **Negative Analysis** (`negative_analysis`)

- **Description**: AO has been analyzed and deemed not suitable
- **Use Case**: After review, the AO doesn't match company capabilities or strategic goals
- **Database**: `tag = 'negative_analysis'`

### 4. **Analyzing** (`analyzing`)

- **Description**: AO is under evaluation
- **Use Case**: Team is reviewing requirements, feasibility, and deciding whether to pursue
- **Database**: `tag = 'analyzing'`

### 5. **Won** (`won`)

- **Description**: Successfully won the contract
- **Use Case**: Response was submitted and contract was awarded
- **Database**: `tag = 'won'`

### 6. **Lost** (`lost`)

- **Description**: Did not win the contract
- **Use Case**: Response was submitted but not selected, or deadline passed
- **Database**: `tag = 'lost'`

### 7. **Deleted** (`deleted`)

- **Description**: AO is marked for exclusion (final state)
- **Use Cases**:
  - User manually discards an AO
  - Scheduler automatically marks expired "new" AOs
- **Characteristics**:
  - Final state - cannot be changed or recovered
  - Filtered out from active views
- **Database**: `tag = 'deleted'`, `discarded = 1`

---

## State Transitions

### Automatic Transitions

| From State | To State    | Trigger                                      | Frequency  | Component            |
| ---------- | ----------- | -------------------------------------------- | ---------- | -------------------- |
| **New**    | **Deleted** | AO deadline (`datelimitereponse`) has passed | Every hour | Expiration Scheduler |

### Manual Transitions (User Actions)

| From State        | To State                | Action            | API Endpoint                      | Method |
| ----------------- | ----------------------- | ----------------- | --------------------------------- | ------ |
| **New**           | Any tracked state       | Set tag/status    | `/api/ao/:idweb/tag` or `/status` | POST   |
| **New**           | **Deleted**             | Discard           | `/api/ao/:idweb/discard`          | POST   |
| Any tracked state | Any other tracked state | Change tag/status | `/api/ao/:idweb/tag` or `/status` | POST   |
| Any tracked state | **Deleted**             | Discard (final)   | `/api/ao/:idweb/discard`          | POST   |

---

## Data Flow

```mermaid
flowchart TB
    subgraph BOAMP["BOAMP OpenDataSoft API"]
        API[All AOs with<br/>descripteur 163, 186, 183]
    end

    subgraph Backend["Backend Server"]
        Scheduler[Expiration Scheduler<br/>runs hourly]
        DB[(SQLite Database<br/>ao_tracking table)]
        Routes[Express Routes<br/>/api/ao/*]
    end

    subgraph Frontend["React Frontend"]
        NewList[New AOs List]
        TrackedList[Tracked AOs Lists<br/>by status]
        Actions[User Actions<br/>tag, discard, reset]
    end

    API -->|Fetch with filters| Routes
    Routes -->|Query tracked IDs| DB
    Routes -->|Return untracked AOs| NewList
    Routes -->|Return tracked AOs| TrackedList

    Scheduler -->|Check for expired| API
    Scheduler -->|Mark as deleted| DB

    Actions -->|Set tag/status| Routes
    Routes -->|Update/insert| DB

    NewList -->|Display| Actions
    TrackedList -->|Display| Actions

    DB -->|Query by tag| TrackedList
```

---

## Typical Workflows

### Workflow 1: Processing a New AO

```mermaid
sequenceDiagram
    actor User
    participant UI as Frontend UI
    participant API as Backend API
    participant DB as Database
    participant BOAMP as BOAMP API

    User->>UI: Views "New AOs" list
    UI->>API: GET /api/ao/new/list
    API->>DB: Get tracked AO IDs
    API->>BOAMP: Fetch all AOs
    API->>API: Filter out tracked
    API->>UI: Return new AOs
    UI->>User: Display new AOs

    User->>UI: Clicks "Analyze" on AO
    UI->>API: POST /api/ao/{id}/tag<br/>{tag: "analyzing"}
    API->>DB: INSERT/UPDATE tracking
    DB->>API: Success
    API->>UI: Return updated tracking
    UI->>User: Move to "Analyzing" list
```

### Workflow 2: Automatic Expiration

```mermaid
sequenceDiagram
    participant Scheduler
    participant API as Backend API
    participant DB as Database
    participant BOAMP as BOAMP API

    Note over Scheduler: Every hour (default)

    Scheduler->>API: expireAOs()
    API->>BOAMP: Fetch all AOs<br/>(descripteur filter)
    BOAMP->>API: Return all matching AOs

    API->>DB: Get tracked AO IDs
    DB->>API: Return tracked IDs

    API->>API: Filter to get new AOs
    API->>API: Check deadlines<br/>datelimitereponse < now

    loop For each expired new AO
        API->>DB: INSERT/UPDATE<br/>tag='deleted'
    end

    API->>Scheduler: Return statistics
    Note over Scheduler: Log results
```

### Workflow 3: Winning a Contract

```mermaid
sequenceDiagram
    actor User
    participant UI as Frontend UI
    participant API as Backend API
    participant DB as Database

    Note over User,DB: AO already in "In Progress" state

    User->>UI: Changes status to "Won"
    UI->>API: POST /api/ao/{id}/status<br/>{status: "won"}
    API->>DB: UPDATE ao_tracking<br/>SET tag='won'
    DB->>API: Success
    API->>UI: Return updated tracking
    UI->>User: Move to "Won" list
    UI->>User: Show success message
```

### Workflow 4: Discarding an AO (Final Action)

```mermaid
sequenceDiagram
    actor User
    participant UI as Frontend UI
    participant API as Backend API
    participant DB as Database

    Note over User,DB: AO in any tracked state

    User->>UI: Clicks "Discard" button
    UI->>API: POST /api/ao/{id}/discard<br/>{record: {...}}
    API->>DB: UPDATE ao_tracking<br/>SET tag='deleted', discarded=1
    DB->>API: Success
    API->>UI: Return updated tracking
    UI->>User: Remove from current list
    UI->>User: Show "AO discarded" message

    Note over User,DB: AO is now in final discarded state
```

---

## API Reference

### Fetch New (Untracked) AOs

```
GET /api/ao/new/list?limit=20&offset=0
```

Returns AOs from BOAMP that don't have tracking entries.

### Get AO Tracking Info

```
GET /api/ao/:idweb
```

Returns tracking information for a specific AO.

### Set AO Tag

```
POST /api/ao/:idweb/tag
Body: { "tag": "in_progress", "record": {...} }
```

Sets or updates the tag for an AO.

### Set AO Status

```
POST /api/ao/:idweb/status
Body: { "status": "won", "record": {...} }
```

Sets or updates the status for an AO (alias for tag).

### Discard AO (Mark as Deleted)

```
POST /api/ao/:idweb/discard
Body: { "record": {...} }
```

Marks an AO as deleted (sets tag='deleted', discarded=1).

### Remove Tracking (Reset to New)

```
DELETE /api/ao/:idweb
```

Deletes the tracking entry, effectively resetting the AO to "new" state.

### Get AOs by Tag

```
GET /api/ao/by-tag/:tag
```

Returns all AOs with a specific tag (in_progress, analyzing, won, etc.).

### Get All Tracked AOs

```
GET /api/ao/all
```

Returns all AOs that have tracking entries.

### Get Deleted AOs with Future Deadlines

```
GET /api/ao/deleted/future
```

Returns deleted AOs where datelimitereponse is still in the future.

### Manually Trigger Expiration Job

```
POST /api/ao/jobs/expire
```

Manually runs the expiration scheduler (useful for testing).

---

## Database Schema

```sql
CREATE TABLE ao_tracking (
    idweb TEXT PRIMARY KEY,
    tag TEXT CHECK(tag IN ('in_progress', 'negative_analysis', 'analyzing', 'won', 'lost', 'deleted')),
    discarded INTEGER DEFAULT 0 CHECK(discarded IN (0, 1)),
    record_data TEXT,  -- JSON string of full BOAMP record
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tag ON ao_tracking(tag);
CREATE INDEX idx_discarded ON ao_tracking(discarded);
```

---

## Key Design Decisions

### 1. **"New" is Data Source, Not a State**

- **Rationale**: AOs come from external BOAMP API, not internal state management
- **Implementation**: "New" AOs are fetched dynamically and filtered against tracking database
- **Trade-off**: Requires API calls, but avoids storing all BOAMP data

### 2. **Separate Tracking State Machine**

- **Rationale**: Clear separation between data source, active tracking, and archived storage
- **Implementation**: State machine only governs tracked AOs (analyzing → in_progress → won/lost/no_go)
- **Benefits**: Simpler state logic, clearer transitions, easier to validate

### 3. **Discarded Storage as Exit Point**

- **Rationale**: Discarded AOs are moved out of active tracking system
- **Implementation**: `tag = 'deleted'` effectively moves AO to separate storage space
- **Benefits**: Clean separation, no mixing of active and archived states

### 4. **Full Record Caching in Tracking**

- **Rationale**: Reduces API calls to BOAMP for tracked AOs
- **Implementation**: `record_data` field stores complete BOAMP record as JSON
- **Benefits**: Faster load times, works if BOAMP API is down, historical data preservation

### 5. **Entrance/Exit Pattern**

- **Rationale**: Clear data flow from source → tracking → storage
- **Implementation**: BOAMP API → New → Tracking States → Discarded Storage
- **Benefits**: Easy to understand, easy to maintain, clear boundaries

---

## Configuration

### Scheduler Interval

Edit `server/server.js` line 52 to change the expiration job frequency:

```javascript
// Run every hour (default)
const expireAOsInterval = scheduleExpireAOs(3600000);

// Or customize (e.g., every 30 minutes)
const expireAOsInterval = scheduleExpireAOs(1800000);
```

### BOAMP API Filters

Edit the descripteur codes in:

- `server/routes/ao.js` line 53
- `server/jobs/expireAOs.js` (descripteurCodes array)

Current filters: `163, 186, 183`

---

## Monitoring & Logging

The expiration scheduler logs detailed information:

```
[TIMESTAMP] Starting AO expiration job...
  - Checking 5 tracked AOs with past deadlines
  - ✓ Expired AO: IDWEB789 (deadline: 2024-09-15, status: analyzing)
  - ↻ Skipped AO: IDWEB101 (already won)
  - ↻ Skipped AO: IDWEB112 (blacklisted)
[TIMESTAMP] AO expiration job completed in 1234ms
  - Expired: 1 AO
  - Skipped: 4 AOs
```

View logs in server console or redirect to a log file:

```bash
cd server
node server.js 2>&1 | tee boamp-server.log
```

---

## Testing

### Manual Testing

1. **Test expiration job manually:**

   ```bash
   curl -X POST http://localhost:3001/api/ao/jobs/expire
   ```

2. **Check new AOs:**

   ```bash
   curl http://localhost:3001/api/ao/new/list?limit=10
   ```

3. **Set an AO tag:**

   ```bash
   curl -X POST http://localhost:3001/api/ao/SOME_IDWEB/tag \
     -H "Content-Type: application/json" \
     -d '{"tag":"analyzing"}'
   ```

4. **Get AOs by tag:**
   ```bash
   curl http://localhost:3001/api/ao/by-tag/analyzing
   ```

### Automated Testing Scenarios

- Test state transitions (new → analyzing → won)
- Test expiration logic with past deadlines
- Test filtering of tracked AOs from new list
- Test recovery from deleted state
- Test invalid tag rejection
- Test concurrent updates

---

## Future Enhancements

### Potential Improvements

1. **State Transition Validation**

   - Define allowed transitions (e.g., can't go from "won" to "lost" directly)
   - Add validation logic in API layer

2. **Transition History**

   - Add `ao_tracking_history` table to track all state changes
   - Enable audit trail and analytics

3. **Notification System**

   - Alert users before deadlines
   - Notify on automatic expiration
   - Email reminders for AOs "in progress"

4. **Advanced Scheduler**

   - Different intervals for different times of day
   - Configurable via API/UI instead of code
   - Multiple scheduled jobs (reminders, archiving, etc.)

5. **Bulk Operations**

   - Bulk state changes (select multiple, change tag)
   - Bulk import/export
   - Batch processing API

6. **State Machine Enforcement**
   - Implement formal state machine with transition rules
   - Prevent invalid transitions
   - Add state transition callbacks/hooks

---

## Troubleshooting

### Common Issues

**Issue**: New AOs not appearing in list

- **Check**: BOAMP API connectivity
- **Check**: Descripteur filter settings
- **Check**: Date filter (are all AOs expired?)

**Issue**: Scheduler not running

- **Check**: Server logs for startup message
- **Check**: No errors in expiration job logs
- **Restart**: Server to reinitialize scheduler

**Issue**: AO appears in both "new" and tracked list

- **Check**: Database query logic in `/api/ao/new/list`
- **Check**: Tracking entry exists with `tag IS NOT NULL`

**Issue**: Can't change AO state

- **Check**: Valid tag value
- **Check**: API endpoint receiving POST request
- **Check**: Database write permissions

---

## Related Documentation

- [CLAUDE.md](../CLAUDE.md) - Project overview and development guidelines
- [COMPONENTS.md](../COMPONENTS.md) - UI component documentation
- [SETUP.md](../SETUP.md) - Setup and installation instructions
- [ODSQL-GUIDE.md](../ODSQL-GUIDE.md) - BOAMP API query guide

---

**Version**: 1.0.0
