# Copilot Instructions - BOAMP Viewer

## Project Overview

BOAMP Viewer is a full-stack React application for tracking French public procurement announcements (Appels d'Offres). It features a tagging system where users can categorize AOs through their lifecycle: new → analyzing → in_progress → won/lost/no_go.

## Architecture

### Full-Stack Structure

- **Frontend**: React 18 + TypeScript + Tailwind (Vite dev server on :5173)
- **Backend**: Express.js + SQLite REST API (port 3001)
- **Data Source**: BOAMP OpenDataSoft API with ODSQL filtering

### Key Data Flow

1. Frontend fetches BOAMP records from external API (filtered by descripteur codes 163/186/183)
2. User actions (tagging, status changes) go through local tracking API (`src/services/trackingApi.ts`)
3. SQLite database stores AO status/tags without duplicating BOAMP data
4. Frontend organizes records by tag into separate columns/sections

## Development Workflow

```bash
# Backend
cd server && npm run dev    # Express server with --watch
# Frontend
npm run dev                 # Vite dev server
# Full stack
npm run dev & cd server && npm run dev
```

## Critical Patterns

### Component Architecture

- **GridCard** (`src/components/ao/GridCard.tsx`): Main record display with expand/collapse
- **Action Buttons** (`src/components/ao/`): Each status has its own button component
- **FilterBar** (`src/components/ui/FilterBar.tsx`): Multi-dimensional filtering (date + status)
- **ColumnContainer** (`src/components/layout/ColumnContainer.tsx`): Kanban-style layout

### State Management Pattern

```tsx
// App.tsx organizes records by tag, not a single array
const [newRecords, setNewRecords] = useState<BOAMPRecord[]>([]);
const [analyzingRecords, setAnalyzingRecords] = useState<BOAMPRecord[]>([]);
// ... separate state for each tag
```

### API Integration

- **External**: BOAMP API uses ODSQL syntax for filtering (`where` parameter)
- **Internal**: REST endpoints in `server/routes/ao.js` for tracking operations
- **Pattern**: Always store full BOAMP record in tracking table for offline capability

### Database Schema

```sql
-- Key table: ao_tracking
CREATE TABLE ao_tracking (
  idweb TEXT PRIMARY KEY,           -- BOAMP record ID
  tag TEXT CHECK(tag IN (...)),     -- Status: new|analyzing|in_progress|won|lost|no_go
  discarded INTEGER DEFAULT 0,     -- Soft delete flag
  record_data TEXT,                -- Full BOAMP JSON record
  created_at DATETIME,
  updated_at DATETIME
);
```

### TypeScript Patterns

- **BOAMPRecord**: External API record structure (`src/types/boamp.ts`)
- **AOTracking**: Internal tracking data (`src/services/trackingApi.ts`)
- **AOTag**: Enum-like union type for status values
- Always include both BOAMP record and tracking info in components

### UI Conventions

- **Expandable content**: Use `framer-motion` for height animations
- **Status colors**: Defined in `src/utils/statusColors.ts`
- **Date handling**: Separate utilities for publication vs response dates (`src/utils/dateFilters.ts`)
- **Filter counts**: Always show record counts next to filter options

## Common Tasks

### Adding New Status

1. Update `AOTag` type in `trackingApi.ts`
2. Add database constraint in `server/db.js`
3. Create action button component
4. Add to state management in `App.tsx`
5. Update filter bar and status colors

### Backend Jobs

- Located in `server/jobs/` (expiration, sync)
- Use ES modules (`import/export`)
- Schedule with setInterval in `server.js`

### BOAMP API Filtering

- Always filter by descripteur codes: `163`, `186`, `183`
- Use ODSQL syntax: `descripteur_code:(163 OR 186 OR 183)`
- Date filtering uses ISO strings and comparison operators

Remember: This app is stateful - changes are persisted locally, not just filtering external data.

## Status Flow

The actual implemented status transitions are:

- **new** → analyzing OR archive
- **analyzing** → in_progress OR no_go (OR remove tag)
- **in_progress** → won OR lost (OR remove tag)
- **Final states** (won/lost/no_go) → remove tag only
