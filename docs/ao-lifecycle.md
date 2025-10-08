# AO (Appel d'Offres) Lifecycle Documentation

## Overview

This document provides a comprehensive view of how an Appel d'Offres (AO) flows through the BOAMP Viewer application, from initial retrieval to final states. It covers all possible states, transitions, and the underlying data flow mechanisms.

## System Architecture Context

The BOAMP Viewer uses a dual-source architecture:
1. **BOAMP OpenDataSoft API**: Source of truth for public procurement announcements
2. **Local Backend Tracking Service**: Persistent state management for AO status tracking

## Complete AO Lifecycle Diagram

```mermaid
stateDiagram-v2
    [*] --> Published: AO published on BOAMP

    Published --> Filtered: API filters applied
    note right of Filtered
        Filters:
        - descripteur_code in [163, 186, 183]
        - datelimitereponse >= today
    end note

    Filtered --> APIResponse: Fetch from OpenDataSoft API

    APIResponse --> LocalState: Store in App state (allRecords)

    LocalState --> TrackingCheck: Check backend tracking

    TrackingCheck --> New: No tracking record found
    TrackingCheck --> Analyzing: tag = 'analyzing'
    TrackingCheck --> InProgress: tag = 'in_progress'
    TrackingCheck --> NegativeAnalysis: tag = 'negative_analysis'
    TrackingCheck --> Won: tag = 'won'
    TrackingCheck --> Lost: tag = 'lost'
    TrackingCheck --> Deleted: tag = 'deleted'

    state "New (Untracked)" as New {
        [*] --> DisplayedInNewTable
        DisplayedInNewTable --> RowHover: User hovers
        RowHover --> DisplayedInNewTable: Mouse leaves
    }

    state "Analyzing" as Analyzing {
        [*] --> DisplayedInAnalyzingTable
        DisplayedInAnalyzingTable --> RowHover: User hovers
        RowHover --> DisplayedInAnalyzingTable: Mouse leaves
    }

    state "In Progress" as InProgress {
        [*] --> DisplayedInProgressTable
        DisplayedInProgressTable --> RowHover: User hovers
        RowHover --> DisplayedInProgressTable: Mouse leaves
    }

    state "Negative Analysis" as NegativeAnalysis {
        [*] --> NotDisplayed
        note right of NotDisplayed
            Filtered from view
            but stored in backend
        end note
    }

    state "Won" as Won {
        [*] --> NotDisplayed
    }

    state "Lost" as Lost {
        [*] --> NotDisplayed
    }

    state "Deleted" as Deleted {
        [*] --> HiddenFromView
        HiddenFromView --> DisplayedInDeletedDialog: User clicks "Deleted AOs" button
        DisplayedInDeletedDialog --> HiddenFromView: Dialog closed
    }

    %% User Actions - Transitions
    New --> Analyzing: User clicks "Analyser"
    New --> Deleted: User clicks delete (×)

    Analyzing --> New: User clicks remove tag (×)
    InProgress --> New: User clicks remove tag (×)

    %% Potential manual transitions (via backend/future features)
    Analyzing --> InProgress: Status update
    Analyzing --> NegativeAnalysis: Status update
    Analyzing --> Won: Status update
    Analyzing --> Lost: Status update
    Analyzing --> Deleted: Status update

    InProgress --> Won: Status update
    InProgress --> Lost: Status update
    InProgress --> Deleted: Status update

    Deleted --> [*]: Permanent removal
    Won --> [*]: Archive
    Lost --> [*]: Archive
    NegativeAnalysis --> [*]: Archive
```

## AO States Detailed Description

### 1. Published (External State)
- **Location**: BOAMP OpenDataSoft platform
- **Description**: AO is officially published by a public entity
- **Data**: Full BOAMPRecord with all metadata
- **Duration**: Persistent until datefindiffusion

### 2. Filtered (Transient State)
- **Location**: API query processing
- **Description**: AO passes through filter criteria
- **Filters Applied**:
  - `descripteur_code` contains 163, 186, or 183
  - `datelimitereponse >= current date`
- **Data Transformation**: None, just inclusion/exclusion logic

### 3. API Response (Transient State)
- **Location**: Network layer
- **Description**: API returns paginated results
- **Data Structure**:
  ```typescript
  {
    total_count: number,
    results: BOAMPRecord[]
  }
  ```

### 4. Local State (Memory State)
- **Location**: React App component state (`allRecords`)
- **Description**: All fetched AOs stored in memory
- **Data**: Array of BOAMPRecord objects
- **Lifecycle**: Persists for session duration, refreshed on page reload

### 5. Tracking Check (Decision Point)
- **Location**: App.tsx useEffect
- **Description**: Compares BOAMP records with backend tracking data
- **Process**:
  1. Fetch all tracking records from `http://localhost:3001/api/ao/all`
  2. Build Map<idweb, AOTag>
  3. Route each AO to appropriate display category

### 6. New (Untracked) - Primary Active State
- **Tag Value**: `null` (no tracking record)
- **Display**: "Nouveaux appels d'offres" table
- **UI Features**:
  - Row hover effects (gray-50 background)
  - Two action buttons:
    - "Analyser" button (blue)
    - Delete button (×, red)
- **User Actions**:
  - Click "Analyser" → Transitions to Analyzing
  - Click delete → Transitions to Deleted
  - View AO details (click row to expand - if implemented)

### 7. Analyzing - Tracked Active State
- **Tag Value**: `"analyzing"`
- **Display**: "Analyse en cours" table (left side, 2-column grid)
- **Height**: Fixed at h-96 (384px) with scrolling
- **UI Features**:
  - Row hover effects
  - Remove tag button (×)
- **User Actions**:
  - Click remove tag → Returns to New state
  - Backend can transition to other states

### 8. In Progress - Tracked Active State
- **Tag Value**: `"in_progress"`
- **Display**: "Réponse en cours" table (right side, 2-column grid)
- **Height**: Fixed at h-96 with scrolling
- **UI Features**:
  - Row hover effects
  - Remove tag button (×)
- **User Actions**:
  - Click remove tag → Returns to New state
  - Backend can transition to Won/Lost/Deleted

### 9. Negative Analysis - Hidden State
- **Tag Value**: `"negative_analysis"`
- **Display**: Not shown in any table
- **Description**: AOs marked as not worth pursuing
- **Storage**: Backend database only
- **Recovery**: Requires direct backend manipulation

### 10. Won - Terminal State
- **Tag Value**: `"won"`
- **Display**: Not shown in UI
- **Description**: Successfully won contracts
- **Storage**: Backend database for historical records
- **Future**: Could have dedicated archive view

### 11. Lost - Terminal State
- **Tag Value**: `"lost"`
- **Display**: Not shown in UI
- **Description**: Unsuccessful bids
- **Storage**: Backend database
- **Future**: Could have analytics view

### 12. Deleted - Semi-Hidden State
- **Tag Value**: `"deleted"`
- **Display**: Hidden by default, viewable via dialog
- **UI Access**: "Deleted AOs" button (if showDeletedButton=true)
- **Dialog**: DeletedAOsDialog component
- **Filter**: Shows only deleted AOs with future due dates
- **API Endpoint**: `http://localhost:3001/api/ao/deleted/future`

## Data Flow Architecture

### Initial Load Sequence

```mermaid
sequenceDiagram
    participant User
    participant App
    participant BOAMP_API
    participant Backend_API
    participant State

    User->>App: Page load
    App->>App: useEffect triggered
    App->>BOAMP_API: fetchAllBOAMPRecords()

    Note over BOAMP_API: Build filters:<br/>- descripteur_code in [163,186,183]<br/>- datelimitereponse >= today

    BOAMP_API->>BOAMP_API: First request (limit=100, offset=0)
    BOAMP_API-->>App: {total_count, results[]}

    loop While offset < total_count
        BOAMP_API->>BOAMP_API: Paginated request
        BOAMP_API-->>App: More results
    end

    App->>State: setAllRecords(results)

    App->>Backend_API: GET /api/ao/all
    Backend_API-->>App: All tracking records
    App->>State: setTrackedRecords(Map<idweb, tag>)

    App->>User: Render tables
```

### User Action Flow - "Analyser" Button

```mermaid
sequenceDiagram
    participant User
    participant AOTable
    participant App
    participant Backend_API
    participant State

    User->>AOTable: Click "Analyser" on AO
    AOTable->>App: handleSetStatus(idweb, "analyzing")

    App->>App: Find record in allRecords
    App->>Backend_API: POST /api/ao/{idweb}/status
    Note over Backend_API: body: {status: "analyzing", record: BOAMPRecord}

    Backend_API->>Backend_API: Upsert tracking record
    Backend_API-->>App: Updated tracking record

    App->>State: Update trackedRecords Map
    Note over State: Map.set(idweb, "analyzing")

    State-->>AOTable: Re-render
    Note over AOTable: AO moves from "New" table<br/>to "Analyzing" table

    AOTable-->>User: Visual update
```

### User Action Flow - Remove Tag

```mermaid
sequenceDiagram
    participant User
    participant AOTable
    participant App
    participant Backend_API
    participant State

    User->>AOTable: Click remove tag (×)
    AOTable->>App: handleRemoveTag(idweb)

    App->>Backend_API: DELETE /api/ao/{idweb}
    Backend_API->>Backend_API: Delete tracking record
    Backend_API-->>App: Success

    App->>State: Update trackedRecords Map
    Note over State: Map.delete(idweb)

    State-->>AOTable: Re-render
    Note over AOTable: AO returns to "New" table

    AOTable-->>User: Visual update
```

## State Mutations and Transitions

### Direct User-Triggered Mutations

| From State | To State | Trigger | API Call | Effect |
|------------|----------|---------|----------|--------|
| New | Analyzing | "Analyser" button click | POST /api/ao/{idweb}/status | Moves to "Analyse en cours" table |
| New | Deleted | Delete (×) button click | POST /api/ao/{idweb}/status | Removes from view, accessible in dialog |
| Analyzing | New | Remove tag (×) click | DELETE /api/ao/{idweb} | Returns to "Nouveaux" table |
| In Progress | New | Remove tag (×) click | DELETE /api/ao/{idweb} | Returns to "Nouveaux" table |

### Backend/System-Triggered Mutations

These transitions are possible through backend API calls but not directly accessible in current UI:

| From State | To State | Trigger | API Call |
|------------|----------|---------|----------|
| Analyzing | In Progress | Status progression | POST /api/ao/{idweb}/status |
| Analyzing | Negative Analysis | Analysis result | POST /api/ao/{idweb}/status |
| Analyzing | Won/Lost | Analysis result | POST /api/ao/{idweb}/status |
| In Progress | Won | Bid result | POST /api/ao/{idweb}/status |
| In Progress | Lost | Bid result | POST /api/ao/{idweb}/status |
| Any | Deleted | Manual deletion | POST /api/ao/{idweb}/status |

### Implicit State Changes

| Condition | Effect | Mechanism |
|-----------|--------|-----------|
| datelimitereponse < today | Filtered out on next reload | API filter `datelimitereponse >= today` |
| datefindiffusion < today | May be removed from BOAMP | External BOAMP system |
| Page refresh | State reloaded from backend | useEffect in App.tsx |

## Component Interaction Model

### Component Hierarchy

```
App (State Manager)
├── Header
├── FilterBanner
├── main
│   ├── AOTable (Analyzing)
│   │   └── AORow[]
│   │       ├── AORowSummary
│   │       └── Actions (remove tag)
│   ├── AOTable (In Progress)
│   │   └── AORow[]
│   │       ├── AORowSummary
│   │       └── Actions (remove tag)
│   └── AOTable (New)
│       ├── AORow[]
│       │   ├── AORowSummary
│       │   └── Actions (Analyser, Delete)
│       └── DeletedAOsDialog (conditional)
└── Footer
```

### Data Props Flow

```mermaid
graph TD
    App[App Component<br/>State: allRecords, trackedRecords]

    App --> |Filter by tag='analyzing'|AT1[AOTable - Analyzing]
    App --> |Filter by tag='in_progress'|AT2[AOTable - In Progress]
    App --> |Filter by no tag|AT3[AOTable - New]

    App --> |handleSetStatus|AT3
    App --> |handleRemoveTag|AT1
    App --> |handleRemoveTag|AT2

    AT1 --> |record|AR1[AORow instances]
    AT2 --> |record|AR2[AORow instances]
    AT3 --> |record|AR3[AORow instances]

    AR1 --> |renderActions callback|Actions1[Remove Tag Button]
    AR2 --> |renderActions callback|Actions2[Remove Tag Button]
    AR3 --> |renderActions callback|Actions3[Analyser + Delete Buttons]

    Actions1 -.->|onClick| App
    Actions2 -.->|onClick| App
    Actions3 -.->|onClick| App
```

## Visual States and UI Rendering

### Display States by Category

#### 1. New AOs Table
- **Title**: "Nouveaux appels d'offres"
- **Layout**: Full width
- **Height**: Dynamic (auto)
- **Columns**:
  - Appel d'offres (objet, idweb, nomacheteur, dateparution)
  - Date limite (relative time)
  - Actions (Analyser + Delete buttons)
- **Empty State**: "Aucun AO dans cette catégorie"
- **Features**:
  - Deleted AOs dialog button
  - Pagination (if implemented in AOTable)

#### 2. Analyzing AOs Table
- **Title**: "Analyse en cours"
- **Layout**: Left side of 2-column grid
- **Height**: Fixed h-96 (384px)
- **Overflow**: Scroll
- **Actions**: Remove tag (×) only
- **Empty State**: "Aucun AO dans cette catégorie"

#### 3. In Progress AOs Table
- **Title**: "Réponse en cours"
- **Layout**: Right side of 2-column grid
- **Height**: Fixed h-96 (384px)
- **Overflow**: Scroll
- **Actions**: Remove tag (×) only
- **Empty State**: "Aucun AO dans cette catégorie"

### Row Visual States

#### Default State
```
┌─────────────────────────────────────────────────────────┐
│ AO Title (line-clamp-2)                                │
│ BOAMPXXXXXXXX • Acheteur Name                          │
│ publié le DD/MM/YYYY                                   │
└─────────────────────────────────────────────────────────┘
```

#### Hover State
```
┌─────────────────────────────────────────────────────────┐
│ AO Title (line-clamp-2)                    [bg-gray-50] │
│ BOAMPXXXXXXXX • Acheteur Name                          │
│ publié le DD/MM/YYYY                                   │
└─────────────────────────────────────────────────────────┘
```

### Loading States

During initial load (`isLoading = true`):
```
┌─────────────────────────────────────────────────────────┐
│                    Loading Spinner                      │
│              "Chargement des annonces..."               │
└─────────────────────────────────────────────────────────┘
```

### Error States

When API fails (`error != null`):
```
┌─────────────────────────────────────────────────────────┐
│                    Error Icon                           │
│                  Error Message                          │
│                  [Retry Button]                         │
└─────────────────────────────────────────────────────────┘
```

## Filter Logic Deep Dive

### API-Level Filtering (boampApi.ts)

#### Descripteur Code Filter
```typescript
// ODSQL syntax for array field
buildDescripteurFilter() → 'descripteur_code in ("163", "186", "183")'
```

This means: Show only AOs where the `descripteur_code` array contains at least one of these values.

#### Date Filter
```typescript
// Current date comparison
buildDateFilter() → 'datelimitereponse >= "2025-10-07"'
```

This ensures only future or current-day AOs are shown.

#### Combined Filter
```typescript
buildWhereClause() →
  'descripteur_code in ("163", "186", "183") AND datelimitereponse >= "2025-10-07"'
```

### Client-Side Filtering (App.tsx)

After fetching all records, client-side filtering separates them:

```typescript
// Get records with specific tag
getRecordsByTag(tag) → allRecords.filter(r => trackedRecords.get(r.idweb) === tag)

// Get untracked (new) records
newRecords → allRecords.filter(r => !trackedRecords.has(r.idweb))
```

## Data Persistence Model

### Frontend State (Volatile)
- **Storage**: React useState in App component
- **Lifecycle**: Lost on page refresh
- **Contents**:
  - `allRecords`: BOAMPRecord[]
  - `trackedRecords`: Map<idweb, AOTag>

### Backend State (Persistent)
- **Storage**: SQLite database (assumed, via backend server)
- **Lifecycle**: Persists across sessions
- **Schema** (inferred):
  ```sql
  CREATE TABLE ao_tracking (
    idweb TEXT PRIMARY KEY,
    tag TEXT,
    discarded INTEGER,
    record_data TEXT, -- JSON
    created_at TIMESTAMP,
    updated_at TIMESTAMP
  );
  ```

### BOAMP API (External Source of Truth)
- **Storage**: OpenDataSoft platform
- **Lifecycle**: Managed by BOAMP/government
- **Access**: Read-only via REST API
- **Updates**: External, unpredictable

## Edge Cases and Special Behaviors

### Case 1: AO Removed from BOAMP
- **Scenario**: AO no longer returned by API (past datefindiffusion)
- **Effect**: Disappears from `allRecords` on next load
- **Backend Tracking**: Persists, becomes orphaned
- **Solution**: Backend should periodically clean orphaned records

### Case 2: User Changes Tag Multiple Times
- **Scenario**: User clicks Analyser, then removes tag, then clicks Analyser again
- **Effect**: Multiple API calls, final state is last action
- **State Consistency**: Maintained via Map update
- **Performance**: Could implement debouncing

### Case 3: Concurrent User Actions
- **Scenario**: Multiple users modify same AO (if multi-user)
- **Effect**: Last write wins
- **Risk**: State inconsistency
- **Mitigation**: Not currently implemented (single-user app)

### Case 4: API Failure During Load
- **Scenario**: BOAMP API returns error
- **Effect**: Error state shown, no data displayed
- **Recovery**: User clicks "Retry" → triggers loadAllData()
- **Partial Data**: Not handled (all-or-nothing approach)

### Case 5: Backend Unreachable
- **Scenario**: localhost:3001 not running
- **Effect**: Tracking data not loaded, all AOs appear as "New"
- **Graceful Degradation**: Yes, app continues with empty tracking
- **Code**:
  ```typescript
  if (trackingResponse.ok) {
    // Load tracking
  }
  // Continues regardless
  ```

### Case 6: Deleted AOs with Past Dates
- **Scenario**: Deleted AO with datelimitereponse in the past
- **Display**: Not shown in Deleted AOs dialog
- **Reason**: Dialog filters by `getDeletedAOsWithFutureDueDate()`
- **Access**: Only via backend database directly

## Performance Considerations

### Initial Load Performance

**Current Approach**: Fetch all matching records at once
- Pros: Simple, no pagination complexity
- Cons: Slow if thousands of records
- API Limitation: 100 records per request
- Implementation: Multiple sequential requests until total_count reached

**Bottleneck Analysis**:
1. Network requests (serial, not parallel)
2. Large JSON parsing
3. State update (entire array replacement)

### Rendering Performance

**Current Approach**: Render all records in tables
- Pros: Simple, no virtual scrolling needed
- Cons: Poor performance with hundreds of rows
- Mitigation: Fixed height tables with overflow scroll

**Optimization Opportunities**:
1. Virtual scrolling (react-window)
2. Memoization of row components
3. Pagination for large lists

### State Update Performance

**Current Approach**: Map-based tracking lookup
- Complexity: O(1) for tag checks
- Memory: O(n) where n = number tracked
- Updates: Create new Map on each change (immutability)

## Future State Considerations

### Potential New States

Based on the AOTag type definition, these states exist but are unused in UI:

1. **negative_analysis**: Could have dedicated table for rejected AOs
2. **won**: Archive view for successful bids
3. **lost**: Archive view for unsuccessful bids

### Proposed Enhancements

1. **Draft State**: AOs being actively worked on
2. **Submitted State**: Bid submitted, awaiting results
3. **Archived State**: Generic archive for old AOs
4. **Expired State**: Auto-transition when datelimitereponse passes

### State History/Audit Trail

Currently not implemented, but valuable for:
- Understanding AO progression
- Analytics on win/loss rates
- Time tracking per stage
- Reverting accidental deletions

Would require backend changes:
```sql
CREATE TABLE ao_status_history (
  id INTEGER PRIMARY KEY,
  idweb TEXT,
  from_state TEXT,
  to_state TEXT,
  changed_at TIMESTAMP,
  changed_by TEXT
);
```

## API Integration Details

### BOAMP OpenDataSoft API

**Base URL**: `https://boamp-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/boamp/records`

**Query Parameters**:
- `where`: ODSQL filter expression
- `limit`: Max records per request (max 100)
- `offset`: Pagination offset
- `order_by`: Sort field and direction

**Response Format**:
```json
{
  "total_count": 523,
  "results": [
    {
      "idweb": "BOAMP2025XXXXX",
      "objet": "...",
      "datelimitereponse": "2025-10-15",
      ...
    }
  ]
}
```

### Backend Tracking API

**Base URL**: `http://localhost:3001/api`

**Endpoints**:

1. `GET /ao/all` - Get all tracking records
   - Response: `AOTracking[]`

2. `POST /ao/{idweb}/status` - Set AO status
   - Body: `{ status: AOTag, record?: BOAMPRecord }`
   - Response: `AOTracking`

3. `DELETE /ao/{idweb}` - Remove tracking
   - Response: Success/Error

4. `GET /ao/deleted/future` - Get deleted AOs with future dates
   - Response: `AOTracking[]`

## Conclusion

The AO lifecycle in BOAMP Viewer is a sophisticated state machine that:

1. **Fetches** data from external API with filters
2. **Stores** data in memory (volatile) and backend (persistent)
3. **Displays** data in categorized tables based on tracking state
4. **Transitions** between states via user actions and backend updates
5. **Manages** visibility through tag-based filtering

The system balances simplicity (client-side filtering, simple state model) with functionality (persistent tracking, multiple views). Future enhancements could include state history, additional tracked states, and performance optimizations for large datasets.
