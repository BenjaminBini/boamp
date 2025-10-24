# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

BOAMP Viewer is a full-stack React application for tracking French public procurement announcements (Appels d'Offres). It features a comprehensive tagging system where users can categorize AOs through their lifecycle: new → analyzing → in_progress → won/lost/no_go. The app combines real-time BOAMP API data with local tracking persistence.

## Documentation

Additional documentation files in the repository:
- `README.md` - Comprehensive project documentation and setup guide
- `SETUP.md` - Detailed setup instructions
- `ODSQL-GUIDE.md` - ODSQL query language reference
- `COMPONENTS.md` - Component architecture documentation
- `docs/AO_LIFECYCLE.md` - Detailed AO lifecycle and workflow documentation
- `server/SYNC-FEATURE.md` - BOAMP sync feature documentation
- `server/BLACKLIST-SYSTEM.md` - Blacklist/discard system documentation

## Architecture Overview

### Full-Stack Structure

- **Frontend**: React 18 + TypeScript + Tailwind CSS (Vite dev server on :5173)
- **Backend**: Express.js + SQLite REST API (port 3001)
- **Data Integration**: BOAMP OpenDataSoft API with local tracking overlay

### Key Data Flow

1. Frontend fetches BOAMP records from external API (filtered by descripteur codes 163/186/183)
2. User interactions (tagging, status changes) persist through local tracking API
3. **Critical**: SQLite stores only tracking metadata (status/tags), NOT full BOAMP records
4. Frontend combines external BOAMP data with local tracking status
5. Records are organized into separate state arrays by tag/status

## Technology Stack

### Frontend

- **React 18+** with TypeScript and hooks
- **Vite** for build tooling and dev server
- **Tailwind CSS** for utility-first styling
- **Framer Motion** for smooth animations

### Backend

- **Express.js** web framework
- **SQLite3** embedded database
- **CORS** and body parsing middleware
- **Background jobs** for AO expiration and sync

## Development Commands

### Setup

```bash
# Frontend dependencies
npm install

# Backend dependencies
cd server && npm install
```

### Development

```bash
# Option 1: Run separately
npm run dev                    # Frontend (Vite dev server on :5173)
cd server && npm run dev       # Backend (Express with --watch on :3001)

# Option 2: Run both
npm run dev & cd server && npm run dev
```

### Other Commands

```bash
npm run build                  # Build frontend for production
npm run preview               # Preview production build
npm run lint                  # Run ESLint
cd server && npm run test:sync # Test BOAMP sync functionality
```

## API Integration

### External BOAMP API

- **Base URL**: `https://boamp-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/boamp/records`
- **Documentation**: https://boamp-datadila.opendatasoft.com/explore/dataset/boamp/api/
- **Query Language**: ODSQL (OpenDataSoft Query Language)

### Internal Tracking API

- **Base URL**: `http://localhost:3001/api`
- **Key Endpoints**:
  - `GET /ao/:idweb` - Get tracking info for an AO
  - `POST /ao/:idweb/tag` - Set tag/status for an AO
  - `POST /ao/:idweb/discard` - Soft delete an AO
  - `GET /ao/status/:tag` - Get all AOs with specific tag
  - `GET /health` - Server health check endpoint

### Key API Parameters (External)

- `where`: ODSQL filter expression (e.g., `descripteur_code:(163 OR 186 OR 183)`)
- `limit`: Number of records per request (default: 20)
- `offset`: Pagination offset
- `order_by`: Sort field (e.g., `datelimitereponse DESC`)

### Filtering Requirements

1. **Descripteur Code Filter**: Only show AOs with descripteur_code containing 163, 186, or 183
   - ODSQL syntax: `descripteur_code:(163 OR 186 OR 183)`
2. **Date Filtering**: Multi-dimensional by publication and response dates
   - Use ISO date strings with comparison operators
   - Implemented in `src/utils/dateFilters.ts`

## Architecture

### Component Structure

Components are organized by purpose:
- **ao/**: AO-specific components (GridCard, action buttons)
- **ui/**: Reusable UI components (filters, badges, spinners, date selectors)
- **layout/**: Layout components (headers, footers, columns, banners)
- **icons/**: Icon components

Key architectural components:
- **App Component** (`src/App.tsx`): Main container with tag-based state management (separate arrays per status)
- **GridCard Component** (`src/components/ao/GridCard.tsx`): Modern card-based display with expand/collapse functionality
- **Action Buttons** (`src/components/ao/`): Individual components for each status transition (AnalyzeButton, InProgressButton, WonButton, LostButton, NoGoButton, RemoveTagButton, DeleteButton)
- **FilterBar Component** (`src/components/ui/FilterBar.tsx`): Multi-dimensional filtering (publication date, response date, status)
- **StatusFlowFilter** (`src/components/ui/StatusFlowFilter.tsx`): Visual flow diagram for status filtering with SVG paths
- **ColumnContainer Component** (`src/components/layout/ColumnContainer.tsx`): Kanban-style layout for organizing AOs by status
- **Date Selectors**: CompactDateSelector, DateRangePillSelector, TimelineScrubber for date filtering UI

### State Management Pattern

```tsx
// App.tsx organizes records by tag, not a single filtered array
const [newRecords, setNewRecords] = useState<BOAMPRecord[]>([]);
const [analyzingRecords, setAnalyzingRecords] = useState<BOAMPRecord[]>([]);
const [inProgressRecords, setInProgressRecords] = useState<BOAMPRecord[]>([]);
// ... separate state for each tag
```

### Data Flow

1. Fetch AOs from external BOAMP API with ODSQL filters
2. Check local tracking API for existing status/tags
3. Organize records into appropriate state arrays based on tags
4. User actions update local tracking API
5. State updates trigger UI reorganization

### Database Schema

```sql
CREATE TABLE ao_tracking (
  idweb TEXT PRIMARY KEY,           -- BOAMP record ID
  tag TEXT CHECK(tag IN (...)),     -- Status enum
  discarded INTEGER DEFAULT 0,     -- Soft delete flag
  record_data TEXT,                -- Full BOAMP JSON record
  created_at DATETIME,
  updated_at DATETIME
);
```

## Development Patterns

### TypeScript Conventions

- **BOAMPRecord**: External API record structure (`src/types/boamp.ts`)
- **AOTracking**: Internal tracking data structure (`src/services/trackingApi.ts`)
- **AOTag**: Union type for status values (`'new' | 'analyzing' | 'in_progress' | 'won' | 'lost' | 'no_go'`)
- Always include both BOAMP record and tracking info in components

### UI Patterns

- **Expandable Content**: Use Framer Motion for height animations
- **Status Colors**: Centralized in `src/utils/statusColors.ts`
- **Date Handling**: Separate utilities for publication vs response dates
- **Filter Counts**: Always show record counts next to filter options

### Code Patterns

#### Adding New Status/Tag

1. Update `AOTag` type in `src/services/trackingApi.ts`
2. Add database constraint in `server/db.js`
3. Create action button component in `src/components/ao/`
4. Add to state management in `App.tsx`
5. Update filter bar and status colors

#### Component Expansion

- Use `framer-motion` for smooth height transitions
- Track expansion state with `useState`
- Use `ResizeObserver` for dynamic height measurement
- Apply proper ARIA attributes for accessibility

#### API Error Handling

- Always handle API errors gracefully
- Show loading states during data fetches
- Use Toast component for user feedback
- Validate API responses before rendering

### Background Jobs

- Located in `server/jobs/` directory
- Use ES modules (`import/export`)
- Scheduled with `setInterval` in `server.js`
- Example: `expireAOs.js`, `syncBOAMP.js`

### Testing & Demo Components

- `src/pages/DateFilterDemo.tsx` - Interactive demo for date filtering features

## Key Files to Remember

- `src/App.tsx` - Main state management and data organization
- `src/services/trackingApi.ts` - Backend API client
- `src/components/ao/GridCard.tsx` - Main record display component
- `src/utils/dateFilters.ts` - Date filtering logic
- `server/routes/ao.js` - REST API endpoints
- `server/db.js` - Database schema and initialization

## ODSQL Query Examples

```javascript
// Filter by descripteur codes
"descripteur_code:(163 OR 186 OR 183)";

// Date range filtering
"dateparution >= '2024-01-01' AND datelimitereponse >= now()";

// Combined filters
"descripteur_code:(163 OR 186 OR 183) AND datelimitereponse >= now()";
```

Remember: This is a stateful application - user actions persist data locally, not just filter external content.
