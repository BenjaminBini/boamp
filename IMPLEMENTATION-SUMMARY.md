# BOAMP Viewer - Implementation Summary

## Overview

BOAMP Viewer is a full-stack React application for tracking French public procurement announcements (Appels d'Offres). This document summarizes the complete implementation including the AO tracking system, database structure, and key features.

## Architecture

### Full-Stack Structure

- **Frontend**: React 18 + TypeScript + Tailwind CSS (Vite dev server on :5173)
- **Backend**: Express.js + SQLite REST API (port 3001)
- **Data Source**: BOAMP OpenDataSoft API with local tracking overlay
- **Background Jobs**: Automatic sync and AO expiration processes

### Key Data Flow

1. Frontend fetches BOAMP records from external API (filtered by descripteur codes 163/186/183)
2. User interactions (tagging, status changes) persist through local tracking API
3. SQLite database stores AO status/tags with full BOAMP records for offline access
4. Frontend organizes records by tag into kanban-style columns

## Database Schema

### ao_tracking Table

```sql
CREATE TABLE ao_tracking (
  idweb TEXT PRIMARY KEY,           -- BOAMP record ID
  tag TEXT CHECK(tag IN (...)),     -- Status: new|analyzing|in_progress|won|lost|no_go
  discarded INTEGER DEFAULT 0,     -- Soft delete flag
  record_data TEXT,                -- Full BOAMP JSON record
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### ao_blacklist Table

```sql
CREATE TABLE ao_blacklist (
  idweb TEXT PRIMARY KEY,
  reason TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## Core Features

### 1. AO Tagging System

- **Status Flow**: new → analyzing → in_progress → won/lost/no_go
- **Individual Action Buttons**: Each status has its own component for transitions
- **Kanban Layout**: Records organized by status in separate columns
- **Persistent Storage**: All status changes saved to SQLite database

### 2. Multi-Dimensional Filtering

- **Publication Date**: today, yesterday, last week, last month, last year, all
- **Response Date**: today, tomorrow, next week, next month, next year, all
- **Status Filter**: Filter by any tag/status
- **Real-time Counts**: Shows number of records for each filter option

### 3. Modern UI Components

- **GridCard**: Expandable card display with Framer Motion animations
- **FilterBar**: Multi-row filtering interface with counts
- **Badge System**: Color-coded status indicators
- **Toast Notifications**: User feedback for actions

### 4. Background Processing

- **Automatic Sync**: Periodic BOAMP API synchronization (every 30 minutes)
- **AO Expiration**: Automatic cleanup of old records
- **Background Jobs**: Scheduled with setInterval, graceful shutdown handling

## Component Architecture

### Frontend Components

```
src/components/
├── ao/                    # AO-specific components
│   ├── GridCard.tsx       # Main record display with expand/collapse
│   ├── ActionButton.tsx   # Base action button component
│   ├── AnalyzeButton.tsx  # Move to analyzing status
│   ├── InProgressButton.tsx, WonButton.tsx, etc.
│   └── DeleteButton.tsx   # Soft delete functionality
├── ui/                    # Reusable UI components
│   ├── FilterBar.tsx      # Multi-dimensional filtering
│   ├── Badge.tsx          # Status badges with colors
│   ├── LoadingSpinner.tsx # Loading states
│   └── Toast.tsx          # User feedback
└── layout/                # Layout components
    ├── ColumnContainer.tsx # Kanban-style columns
    ├── Header.tsx, Footer.tsx
    └── FilterBanner.tsx    # Active filter display
```

### Backend Structure

```
server/
├── server.js              # Express server with job scheduling
├── db.js                  # SQLite database setup and schema
├── routes/ao.js           # REST API endpoints for tracking
└── jobs/                  # Background processes
    ├── expireAOs.js       # Auto-expire old AOs
    └── syncBOAMP.js       # Sync with BOAMP API
```

## API Integration

### External BOAMP API

- **Endpoint**: `https://boamp-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/boamp/records`
- **Query Language**: ODSQL (OpenDataSoft Query Language)
- **Filters**: `descripteur_code:(163 OR 186 OR 183)` for procurement categories
- **Date Filtering**: Publication and response date ranges

### Internal Tracking API

- **Base URL**: `http://localhost:3001/api`
- **Key Endpoints**:
  - `GET /ao/:idweb` - Get tracking info for an AO
  - `POST /ao/:idweb/tag` - Set tag/status for an AO
  - `POST /ao/:idweb/discard` - Soft delete an AO
  - `GET /ao/status/:tag` - Get all AOs with specific tag
  - `POST /ao/jobs/sync` - Manual sync trigger

## State Management Pattern

### Tag-Based Organization

```tsx
// App.tsx organizes records by tag, not a single filtered array
const [newRecords, setNewRecords] = useState<BOAMPRecord[]>([]);
const [analyzingRecords, setAnalyzingRecords] = useState<BOAMPRecord[]>([]);
const [inProgressRecords, setInProgressRecords] = useState<BOAMPRecord[]>([]);
const [wonRecords, setWonRecords] = useState<BOAMPRecord[]>([]);
const [lostRecords, setLostRecords] = useState<BOAMPRecord[]>([]);
const [noGoRecords, setNoGoRecords] = useState<BOAMPRecord[]>([]);
```

### Data Flow

1. Fetch from external BOAMP API with filters
2. Check local tracking API for existing tags/status
3. Organize into appropriate state arrays based on tags
4. User actions update tracking API and re-organize state
5. Background sync keeps data fresh

## Key Development Patterns

### TypeScript Structure

- **BOAMPRecord**: External API record structure (`src/types/boamp.ts`)
- **AOTracking**: Internal tracking data (`src/services/trackingApi.ts`)
- **AOTag**: Union type for status values
- Always include both BOAMP record and tracking info in components

### UI Conventions

- **Expandable Content**: Framer Motion for height animations
- **Status Colors**: Centralized mapping in `src/utils/statusColors.ts`
- **Date Handling**: Separate utilities for different date types
- **Filter Counts**: Real-time count display for all filter options

### Error Handling

- Graceful API error handling with user feedback
- Loading states for all async operations
- Toast notifications for action results
- Fallback content for missing data

## Testing & Development

### Quick Start

```bash
# Frontend
npm run dev                # Vite dev server on :5173

# Backend
cd server && npm run dev   # Express with --watch on :3001

# Full stack
npm run dev & cd server && npm run dev
```

### Key Scripts

```bash
npm run build             # Production build
npm run lint              # ESLint validation
cd server && npm run test:sync  # Test BOAMP sync
```

### Database Management

- SQLite database auto-created on first run
- Indexes on tag and discarded columns for performance
- Full BOAMP records stored as JSON for offline access
- Background jobs handle data lifecycle

## Production Notes

- Uses ES modules throughout (`import/export`)
- Strict TypeScript configuration
- CORS enabled for development
- Background jobs with graceful shutdown
- Comprehensive logging for debugging
- Persistent local storage of full BOAMP records

This implementation provides a complete AO tracking system with modern React patterns, robust backend API, and automated data management.
