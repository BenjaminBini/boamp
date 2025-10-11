# BOAMP AO Tracking - Setup & Usage Guide

## Overview

BOAMP Viewer is a full-stack AO (Appels d'Offres) tracking application featuring:

- **Backend**: Express.js + SQLite database with REST API
- **Frontend**: React 18 with TypeScript and modern UI components
- **Features**: Kanban-style AO tracking, multi-dimensional filtering, automatic sync

## Architecture

### Backend (server/)

- **Express.js** server on port 3001
- **SQLite** database (`server/boamp.db`) with automatic schema creation
- **REST API** for AO tracking operations
- **Background Jobs** for sync and expiration

### Frontend (src/)

- **React 18+** with TypeScript and hooks
- **Tailwind CSS** for modern styling
- **Framer Motion** for smooth animations
- **Kanban-style layout** with columns by status

## Quick Start

### 1. Install Dependencies

```bash
# Frontend dependencies
npm install

# Backend dependencies
cd server && npm install
```

### 2. Start the Backend

```bash
cd server
npm run dev
```

Backend runs on `http://localhost:3001` with auto-restart
Health check: `http://localhost:3001/health`

### 3. Start the Frontend

In a new terminal:

```bash
npm run dev
```

Frontend runs on `http://localhost:5173` with hot reload

### 4. Alternative: Start Both

```bash
npm run dev & cd server && npm run dev
```

## Features

### AO Status Flow

```
new → analyzing → in_progress → won/lost/no_go
```

Each AO can be tagged with:

- **new** - Recently imported AOs (auto-assigned by sync)
- **analyzing** - AOs under evaluation for relevance
- **in_progress** - AOs being actively pursued (proposal preparation)
- **won** - Successfully awarded contracts
- **lost** - Unsuccessful bids
- **no_go** - AOs determined not worth pursuing

### Kanban Layout

The interface organizes AOs into columns by status:

- **New AOs** - Untagged and "new" status AOs
- **Analyzing** - AOs under evaluation
- **In Progress** - Active proposals
- **Final Status** - Won/Lost/No-Go columns

### Advanced Filtering

Multi-dimensional filtering by:

- **Publication Date**: today, yesterday, last week, last month, last year
- **Response Date**: today, tomorrow, next week, next month, next year
- **Status**: Filter by any tag/status
- **Real-time Counts**: Shows number of records for each filter option

### User Workflow

1. **Browse new AOs** in the leftmost column
2. **Click action buttons** to move AOs between statuses
3. **Use filters** to find specific AOs
4. **Expand cards** to see full details
5. **Track progress** through the kanban flow

## API Endpoints

### Tracking Operations

#### GET /api/ao/:idweb

Get tracking info for a specific AO

#### POST /api/ao/:idweb/tag

Set a tag/status for an AO

```json
{
  "tag": "analyzing",
  "record": {
    /* Optional: Full BOAMP record to store */
  }
}
```

#### POST /api/ao/:idweb/discard

Mark an AO as discarded (soft delete)

```json
{
  "record": {
    /* Optional: Full BOAMP record to store */
  }
}
```

#### DELETE /api/ao/:idweb

Remove tracking (reset to untagged)

#### GET /api/ao/status/:tag

Get all AOs with a specific tag

#### GET /api/ao/discarded/list

Get all discarded AOs

### Background Jobs

#### POST /api/ao/jobs/sync

Manually trigger BOAMP sync

#### GET /health

Server health check

## Database Schema

```sql
CREATE TABLE ao_tracking (
  idweb TEXT PRIMARY KEY,
  tag TEXT CHECK(tag IN ('new', 'analyzing', 'in_progress', 'won', 'lost', 'no_go')),
  discarded INTEGER DEFAULT 0 CHECK(discarded IN (0, 1)),
  record_data TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE ao_blacklist (
  idweb TEXT PRIMARY KEY,
  reason TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**Note**: The `record_data` column stores the full BOAMP record as JSON, ensuring AOs remain accessible even if removed from the external API.

## File Structure

```
boamp/
├── src/                        # Frontend React application
│   ├── App.tsx                 # Main app with tag-based state management
│   ├── components/
│   │   ├── ao/                 # AO-specific components
│   │   │   ├── GridCard.tsx    # Main record display card
│   │   │   ├── AnalyzeButton.tsx, InProgressButton.tsx, etc.
│   │   │   └── DeleteButton.tsx # Soft delete functionality
│   │   ├── ui/                 # Reusable UI components
│   │   │   ├── FilterBar.tsx   # Multi-dimensional filtering
│   │   │   ├── Badge.tsx       # Status badges with colors
│   │   │   └── Toast.tsx       # User feedback notifications
│   │   └── layout/             # Layout components
│   │       ├── ColumnContainer.tsx # Kanban-style columns
│   │       └── Header.tsx, Footer.tsx
│   ├── services/
│   │   └── trackingApi.ts      # Backend API client
│   ├── utils/
│   │   ├── dateFilters.ts      # Date filtering logic
│   │   └── statusColors.ts     # Status color mapping
│   └── types/
│       └── boamp.ts            # TypeScript interfaces
│
├── server/                     # Backend Express.js application
│   ├── server.js               # Express server with job scheduling
│   ├── db.js                   # SQLite database setup
│   ├── routes/ao.js            # API routes for tracking
│   ├── jobs/                   # Background processes
│   │   ├── expireAOs.js        # Auto-expire old AOs
│   │   └── syncBOAMP.js        # Sync with BOAMP API
│   └── boamp.db               # SQLite database (auto-created)
│
├── docs/                       # Documentation
├── .github/
│   └── copilot-instructions.md # AI agent guidance
└── Configuration files (vite, typescript, tailwind, etc.)
```

## Development

### Frontend Development

```bash
npm run dev         # Vite dev server with hot reload
npm run build       # Production build
npm run preview     # Preview production build
npm run lint        # ESLint validation
```

### Backend Development

```bash
cd server
npm run dev         # Express server with --watch (auto-restart)
npm start           # Production mode
npm run test:sync   # Test BOAMP sync functionality
```

### Full Stack Development

```bash
# Run both with one command
npm run dev & cd server && npm run dev
```

## Background Jobs

The server automatically runs background jobs:

### BOAMP Sync (every 30 minutes)

- Fetches new AOs from BOAMP API
- Assigns "new" status to untracked AOs
- Updates existing AOs if data changed
- Manual trigger: `POST /api/ao/jobs/sync`

### AO Expiration (every 60 minutes)

- Removes old AOs past their response deadline
- Configurable expiration logic

## Troubleshooting

### Backend Issues

- **Connection**: Check `curl http://localhost:3001/health`
- **Database**: Verify `server/boamp.db` exists and is readable
- **Logs**: Check server console for error messages
- **Port**: Ensure port 3001 isn't already in use

### Frontend Issues

- **API Errors**: Check browser console and network tab
- **Build Errors**: Run `npm run build` to check TypeScript errors
- **Dependencies**: Try `npm install` to refresh packages

### Data Issues

- **Missing AOs**: Check if BOAMP API is accessible
- **Sync Problems**: Run `npm run test:sync` in server directory
- **Database**: Use SQLite browser to inspect `server/boamp.db`

## Configuration

### Sync Interval

Edit `server/server.js` to change sync frequency:

```javascript
// 15 minutes
scheduleSyncBOAMP(900000);

// 1 hour
scheduleSyncBOAMP(3600000);
```

### BOAMP Filters

Edit `server/jobs/syncBOAMP.js` to modify which AOs are fetched:

```javascript
const descripteurCodes = ["163", "186", "183"]; // Procurement categories
```

## Production Deployment

### Environment Setup

- Node.js 18+ required
- SQLite database auto-created
- Environment variables (optional):
  - `PORT` - Backend port (default: 3001)
  - `DB_PATH` - Database file path (default: ./boamp.db)

### Build Process

```bash
# Frontend production build
npm run build

# Backend (no build needed, runs directly)
cd server && npm start
```

### Key Features Summary

- **Full-stack AO tracking** with persistent SQLite storage
- **Kanban-style interface** for visual workflow management
- **Multi-dimensional filtering** with real-time counts
- **Automatic BOAMP sync** every 30 minutes
- **Modern React UI** with TypeScript and Tailwind CSS
- **Background job processing** for data management
- **Expandable card interface** with smooth animations
- **Comprehensive API** for all tracking operations

The application provides a complete solution for managing French public procurement announcements with modern web technologies and robust data persistence.
