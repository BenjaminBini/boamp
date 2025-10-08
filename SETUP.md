# BOAMP AO Tracking - Setup & Usage Guide

## Overview

BOAMP Viewer now includes a full-stack AO (Appels d'Offres) tracking system with:
- **Backend**: Express.js + SQLite database
- **Frontend**: React with TypeScript
- **Features**: Tag AOs, track status, discard unwanted items, pagination

## Architecture

### Backend (server/)
- **Express.js** server on port 3001
- **SQLite** database (`server/boamp.db`)
- **REST API** for tracking AO statuses

### Frontend (src/)
- **React 18+** with TypeScript
- **Tailwind CSS** for styling
- **Pagination** instead of infinite scroll
- **Three-table dashboard**: Tagged AOs + Main table

## Quick Start

### 1. Start the Backend

```bash
cd server
npm start
```

Backend will run on `http://localhost:3001`

Health check: `http://localhost:3001/health`

### 2. Start the Frontend

In a new terminal:

```bash
npm run dev
```

Frontend will run on `http://localhost:5173`

## Features

### Tag System

Each AO can be tagged with one of:
- **Réponse en cours** - Response in progress
- **Analyse négative** - Negative analysis
- **Gagné** - Won
- **Perdu** - Lost

### Dashboard Layout

1. **Top Section**: Two side-by-side tables
   - Left: "Analyse négative" tagged AOs
   - Right: "Réponse en cours" tagged AOs

2. **Bottom Section**: "À analyser" table
   - Main table with untagged AOs
   - Pagination controls
   - Tag dropdown and discard button for each row

### User Workflow

1. **Browse AOs** in the "À analyser" table
2. **Tag an AO** using the dropdown (moves it to the appropriate table)
3. **Discard an AO** using the × button (removes it from view)
4. **Remove a tag** from tagged tables using the × button
5. **Navigate pages** using pagination controls

## API Endpoints

### GET /api/ao/:idweb
Get tracking info for a specific AO

### POST /api/ao/:idweb/tag
Set a tag for an AO
```json
{
  "tag": "Réponse en cours",
  "record": { /* Optional: Full BOAMP record to store */ }
}
```

### POST /api/ao/:idweb/discard
Mark an AO as discarded
```json
{
  "record": { /* Optional: Full BOAMP record to store */ }
}
```

### DELETE /api/ao/:idweb
Remove tracking (reset to untagged)

### GET /api/ao/by-tag/:tag
Get all AOs with a specific tag

### GET /api/ao/discarded/list
Get all discarded AOs

## Database Schema

```sql
CREATE TABLE ao_tracking (
  idweb TEXT PRIMARY KEY,
  tag TEXT CHECK(tag IN ('Réponse en cours', 'Analyse négative', 'Gagné', 'Perdu')),
  discarded INTEGER DEFAULT 0 CHECK(discarded IN (0, 1)),
  record_data TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**Note**: The `record_data` column stores the full BOAMP record as JSON. This ensures tagged AOs are always available in the tagged tables, even if they're not in the current BOAMP API results.

## File Structure

```
boamp/
├── server/
│   ├── server.js          # Express server
│   ├── db.js              # SQLite setup
│   ├── routes/ao.js       # API routes
│   ├── package.json       # Backend dependencies
│   └── boamp.db          # SQLite database (auto-created)
│
├── src/
│   ├── components/
│   │   ├── ao/
│   │   │   ├── AOTable.tsx           # Main table with pagination
│   │   │   ├── AOCompactTable.tsx    # Table with tag/discard actions
│   │   │   └── TaggedAOTables.tsx    # Side-by-side tagged tables
│   │   └── ui/
│   │       └── Pagination.tsx        # Pagination component
│   │
│   ├── services/
│   │   ├── boampApi.ts      # BOAMP API client
│   │   └── trackingApi.ts   # Backend API client
│   │
│   └── App.tsx              # Main dashboard layout
│
└── SETUP.md                 # This file
```

## Development

### Backend Development

Watch mode (Node 18+):
```bash
cd server
npm run dev
```

### Frontend Development

```bash
npm run dev
```

### Build for Production

Frontend:
```bash
npm run build
npm run preview
```

## Troubleshooting

### Backend not connecting

- Check backend is running: `curl http://localhost:3001/health`
- Check CORS is enabled (already configured)
- Check port 3001 is not in use

### Tagged AOs not loading

- Check browser console for API errors
- Verify backend database has data: `sqlite3 server/boamp.db "SELECT * FROM ao_tracking;"`
- Check network tab in browser devtools

### Frontend build errors

- Run `npm install` to ensure dependencies are up to date
- Check TypeScript errors: `npm run build`

## Next Steps

### Recommended Enhancements

1. **Persistent excluded IDs**: Store discarded/tagged IDs in localStorage to persist across page reloads
2. **Optimistic UI updates**: Update UI immediately before API call completes
3. **Toast notifications**: Add visual feedback when tagging/discarding
4. ~~**Full BOAMP data for tagged AOs**~~: ✅ **COMPLETED** - Full AO data is now stored in backend
5. **Search/filter**: Add search functionality to tables
6. **Export**: Allow exporting tagged AOs to CSV/Excel
7. **Authentication**: Add user accounts and multi-user support

## Technical Notes

- Tagged/discarded AOs are excluded from main table count
- Pagination is client-side for API results
- Tags are exclusive (one tag per AO)
- Removing a tag resets AO to untagged state
- Database uses indexes on `tag` and `discarded` columns for performance
- **Full BOAMP records** are stored in the database when tagging/discarding, eliminating dependency on BOAMP API for displaying tagged AOs
- Tagged AO tables load directly from the backend database, not from BOAMP API
- The `record_data` column contains the complete BOAMP record as JSON
