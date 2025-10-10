# AO Lifecycle in BOAMP Viewer

This document describes the complete lifecycle of an Appel d'Offres (AO) from the BOAMP API within our application, including all possible states and state transitions.

## Overview

AOs (Appels d'Offres) flow through our system from the BOAMP OpenDataSoft API into our tracking database, where users can categorize and manage them through various states in a kanban-style interface. The system also includes automatic state management for expired AOs.

---

## Status Flow

```
new → analyzing → in_progress → won/lost/no_go
 ↓         ↓           ↓            ↓
Remove tag at any stage, or discard (soft delete)
```

### Status Definitions
- **new**: Recently imported AOs awaiting review (auto-assigned by sync)
- **analyzing**: AOs under evaluation for relevance/fit
- **in_progress**: AOs being actively pursued (proposal preparation) 
- **won**: Successfully awarded contracts
- **lost**: Unsuccessful bids
- **no_go**: AOs determined not worth pursuing

## State Diagram

```mermaid
stateDiagram-v2
    [*] --> BOAMP_API: Fetch AOs
    BOAMP_API --> New: Auto-sync job assigns

    New --> Analyzing: User clicks "Analyze"
    New --> InProgress: User clicks "Start"
    New --> Won: User clicks "Won"
    New --> Lost: User clicks "Lost"
    New --> NoGo: User clicks "No Go"
    New --> Discarded: User clicks "Delete"

    Analyzing --> InProgress: User clicks "Start"
    Analyzing --> Won: User clicks "Won"
    Analyzing --> Lost: User clicks "Lost"
    Analyzing --> NoGo: User clicks "No Go"
    Analyzing --> New: User removes tag
    Analyzing --> Discarded: User discards

    InProgress --> Won: User clicks "Won"
    InProgress --> Lost: User clicks "Lost"
    InProgress --> NoGo: User clicks "No Go"
    InProgress --> New: User removes tag
    InProgress --> Discarded: User discards

    Won --> New: User removes tag
    Lost --> New: User removes tag
    NoGo --> New: User removes tag
    
    Won --> [*]: Final state
    Lost --> [*]: Final state
    NoGo --> [*]: Final state
    Discarded --> [*]: Soft deleted
```

    NegativeAnalysis --> InProgress: User changes tag
    NegativeAnalysis --> Analyzing: User changes tag
    NegativeAnalysis --> Won: User changes tag
    NegativeAnalysis --> Lost: User changes tag
    NegativeAnalysis --> Deleted: User discards
    NegativeAnalysis --> New: User resets tracking

    Analyzing --> InProgress: User changes tag
    Analyzing --> NegativeAnalysis: User changes tag
    Analyzing --> Won: User changes tag
    Analyzing --> Lost: User changes tag
    Analyzing --> Deleted: User discards
    Analyzing --> New: User resets tracking

    Won --> InProgress: User changes tag
    Won --> NegativeAnalysis: User changes tag
    Won --> Analyzing: User changes tag
    Won --> Lost: User changes tag
    Won --> Deleted: User discards
    Won --> New: User resets tracking

    Lost --> InProgress: User changes tag
    Lost --> NegativeAnalysis: User changes tag
    Lost --> Analyzing: User changes tag
    Lost --> Won: User changes tag
    Lost --> Deleted: User discards
    Lost --> New: User resets tracking

    Deleted --> InProgress: User changes tag
    Deleted --> NegativeAnalysis: User changes tag
    Deleted --> Analyzing: User changes tag
    Deleted --> Won: User changes tag
    Deleted --> Lost: User changes tag
    Deleted --> New: User resets tracking

    New --> [*]: Removed from BOAMP
    Deleted --> [*]: Archived

    note right of New
        Not tracked in database
        Visible in "New" list
    end note

    note right of Deleted
        Marked for exclusion
        Can be recovered
    end note
```

---

## States

### 1. **New** (Implicit State)
- **Description**: AO exists in BOAMP API but has no tracking entry in our database
- **Characteristics**:
  - Not stored in `ao_tracking` table
  - Visible in the "New AOs" list in the UI
  - Fetched dynamically from BOAMP API
  - Filtered by descripteur codes (163, 186, 183)
  - Only shown if `datelimitereponse` is in the future (by default)
- **Database**: No entry exists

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
- **Description**: AO is marked for exclusion
- **Use Cases**:
  - User manually discards an AO
  - Scheduler automatically marks expired "new" AOs
- **Characteristics**:
  - Can still be recovered by changing tag
  - Can be filtered out from views
- **Database**: `tag = 'deleted'`, `discarded = 1`

---

## State Transitions

### Automatic Transitions

| From State | To State | Trigger | Frequency | Component |
|------------|----------|---------|-----------|-----------|
| **New** | **Deleted** | AO deadline (`datelimitereponse`) has passed | Every hour | Expiration Scheduler |

### Manual Transitions (User Actions)

| From State | To State | Action | API Endpoint | Method |
|------------|----------|--------|--------------|--------|
| **New** | Any tracked state | Set tag/status | `/api/ao/:idweb/tag` or `/status` | POST |
| **New** | **Deleted** | Discard | `/api/ao/:idweb/discard` | POST |
| Any tracked state | Any other tracked state | Change tag/status | `/api/ao/:idweb/tag` or `/status` | POST |
| Any tracked state | **New** | Reset/remove tracking | `/api/ao/:idweb` | DELETE |
| Any tracked state | **Deleted** | Discard | `/api/ao/:idweb/discard` | POST |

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

### Workflow 4: Recovering a Deleted AO

```mermaid
sequenceDiagram
    actor User
    participant UI as Frontend UI
    participant API as Backend API
    participant DB as Database

    User->>UI: Views "Deleted" list
    UI->>API: GET /api/ao/by-tag/deleted
    API->>DB: SELECT WHERE tag='deleted'
    DB->>API: Return deleted AOs
    API->>UI: Return list
    UI->>User: Display deleted AOs

    User->>UI: Clicks "Recover" → "In Progress"
    UI->>API: POST /api/ao/{id}/tag<br/>{tag: "in_progress"}
    API->>DB: UPDATE ao_tracking<br/>SET tag='in_progress',<br/>discarded=0
    DB->>API: Success
    API->>UI: Return updated tracking
    UI->>User: Move to "In Progress" list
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

### 1. **"New" is an Implicit State**
- **Rationale**: Avoids database bloat by not storing every AO from BOAMP
- **Implementation**: "New" AOs are those fetched from BOAMP API that don't have a tracking entry
- **Trade-off**: Requires filtering on every request, but keeps database lean

### 2. **Soft Delete Pattern**
- **Rationale**: Allows recovery of accidentally deleted/discarded AOs
- **Implementation**: "Deleted" is just another tag; records remain in database
- **Benefits**: Audit trail, undo capability, historical tracking

### 3. **Automatic Expiration**
- **Rationale**: Keeps "new" list clean and relevant
- **Implementation**: Hourly scheduler marks expired untracked AOs as deleted
- **Benefits**: Users don't see stale opportunities, reduces manual cleanup

### 4. **Full Record Caching**
- **Rationale**: Reduces API calls to BOAMP for tracked AOs
- **Implementation**: `record_data` field stores complete BOAMP record as JSON
- **Benefits**: Faster load times, works if BOAMP API is down, historical data preservation

### 5. **Tag-Based State Machine**
- **Rationale**: Simple, flexible state management
- **Implementation**: Single `tag` column with CHECK constraint
- **Benefits**: Easy to query, easy to extend, easy to understand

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
[2025-10-07T12:00:00.000Z] Starting AO expiration job...
  - Fetched 250 AOs from BOAMP API
  - Found 45 tracked AOs in database
  - Identified 205 new (untracked) AOs
  - Found 12 expired AOs to mark as deleted
  - Successfully marked 12 AOs as deleted
[2025-10-07T12:00:01.234Z] AO expiration job completed in 1234ms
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

**Last Updated**: 2025-10-07
**Version**: 1.0.0
