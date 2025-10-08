# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

BOAMP Viewer is a React-based web application for browsing "Bulletin Officiel des Annonces des Marchés Publics" (Official Bulletin of Public Procurement Announcements). The app fetches data from the BOAMP OpenDataSoft API and displays it in an expandable table view.

## Technology Stack

- **Frontend Framework**: React 18+ with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **API**: BOAMP OpenDataSoft API (https://boamp-datadila.opendatasoft.com)

## Development Commands

### Setup

```bash
npm install          # Install dependencies
```

### Development

```bash
npm run dev         # Start development server (usually http://localhost:5173)
npm run build       # Build for production
npm run preview     # Preview production build
npm run lint        # Run ESLint
```

## API Integration

### BOAMP API Endpoint

- Base URL: `https://boamp-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/boamp/records`
- Documentation: https://boamp-datadila.opendatasoft.com/explore/dataset/boamp/api/

### Key API Parameters

- `where`: Filter expression (e.g., for descripteur_code filtering)
- `limit`: Number of records per request
- `offset`: Pagination offset
- `order_by`: Sort field (e.g., `datelimitereponse`)

### Filtering Requirements

1. **Descripteur Code Filter**: Only show AOs with descripteur_code containing 163, 186, or 183
   - Use array field filtering syntax from API documentation
2. **Date Filter**: By default, show only AOs with `datelimitereponse` in the future
   - Compare against current date using API's date comparison operators

## Architecture

### Component Structure

- **App Component**: Main container, manages state and data fetching
- **AOTable Component**: Displays the table of Appels d'Offres with expandable rows
- **AORow Component**: Individual row with expand/collapse functionality
- **LoadMoreButton Component**: Pagination control showing remaining count

### Data Flow

1. Fetch AOs from API with initial filters applied
2. Store in component state along with total count
3. Display limited results (default page size)
4. Load more on button click, appending to existing results

### State Management

- Use React hooks (useState, useEffect) for data and UI state
- Track: current AOs, total count, loading state, expanded rows, filters

## Tailwind Configuration

- Configure for optimal React development
- Use responsive utilities for mobile-friendly design
- Leverage Tailwind's color palette and spacing scale

## Code Patterns

### Expandable Rows

- Each row should toggle between collapsed (summary) and expanded (full details) states
- Use conditional rendering based on row ID or index
- Apply smooth transitions for better UX

### Pagination

- Track loaded count vs total count
- Display "Load more (n remaining)" button when applicable
- Hide button when all records are loaded

### Error Handling

- Handle API errors gracefully
- Show loading states during data fetches
- Validate API responses before rendering

## Other instructions

- Alwayse use serena when navigating the sources or any other relevant usecase.
- Always use agents for doc, code review or dev xc
- Always use agents when relevent
- always use serena and agents