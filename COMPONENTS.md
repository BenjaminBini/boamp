# Component Documentation

## Architecture Overview

```
App.tsx (Main Container)
   │
   ├── Header (BOAMP Viewer Title)
   ├── Info Banner (Active Filters)
   │
   └── AOTable (Data Management)
        ├── Loading State
        ├── Error State
        ├── Empty State
        │
        └── Records List
             ├── AORow (Expandable)
             │    ├── Summary View (always visible)
             │    │    ├── Title
             │    │    ├── Organization
             │    │    ├── Deadline
             │    │    └── Status Badge
             │    │
             │    └── Expanded Details (conditional)
             │         ├── ID & Metadata
             │         ├── Dates
             │         ├── Descriptors
             │         └── View Full Link
             │
             └── LoadMoreButton (Pagination)
```

## File Descriptions

### Core Application

**src/App.tsx**
- Main application component
- Provides header, info banner, and footer
- Renders AOTable component
- Responsive layout with Tailwind

### Components

**src/components/AOTable.tsx**
- Manages data fetching and state
- Handles pagination logic
- Displays loading, error, and empty states
- Maps records to AORow components
- Shows record count and total

**src/components/AORow.tsx**
- Expandable/collapsible row for each record
- Summary view (always visible):
  - Title, organization, deadline
  - Department codes
  - Status badge
- Expanded view (click to toggle):
  - Full metadata (ID, family, nature, procedure)
  - Dates (publication, end of distribution)
  - Descriptors with color coding
  - Link to full announcement
- Smooth transitions with CSS
- Accessible (aria-expanded)

**src/components/LoadMoreButton.tsx**
- Pagination control
- Shows remaining record count
- Loading spinner state
- Auto-hides when no more records
- Disabled state during loading

### Services

**src/services/boampApi.ts**
- API integration layer
- ODSQL query builder functions:
  - `buildDescripteurFilter()`: Filter by codes 163, 186, 183
  - `buildDateFilter()`: Filter by future deadlines
  - `buildWhereClause()`: Combine filters
- `fetchBOAMPRecords()`: Main API fetch function
- Error handling with typed errors

### Types

**src/types/boamp.ts**
- TypeScript interfaces for type safety
- `BOAMPRecord`: Individual announcement structure
- `BOAMPApiResponse`: API response wrapper
- `BOAMPQueryParams`: Query parameters
- `BOAMPError`: Error structure

## Data Flow

```
User Opens App
     ↓
AOTable useEffect
     ↓
fetchBOAMPRecords(limit: 20, offset: 0)
     ↓
API Call with ODSQL filters
     ↓
Response: { total_count, results }
     ↓
State Update: setRecords(), setTotalCount()
     ↓
Render AORow for each record
     ↓
User Clicks "Load More"
     ↓
fetchBOAMPRecords(limit: 20, offset: 20)
     ↓
Append new results to existing records
     ↓
Update UI
```

## Styling

All components use Tailwind CSS utility classes:
- **Color Palette**: Indigo primary, gray neutrals
- **Responsive**: Mobile-first with md: breakpoints
- **Transitions**: 200-300ms duration for smooth animations
- **Shadows**: Subtle elevations for depth
- **Status Colors**:
  - Green: Published (publié)
  - Gray: Archived (archivé)
  - Red: Cancelled (annulé)
  - Blue: Default

## State Management

Simple React state (no external library needed):
- `records`: Array of BOAMP records
- `totalCount`: Total matching records
- `isLoading`: Initial loading state
- `isLoadingMore`: Pagination loading state
- `error`: Error state
- `offset`: Current pagination offset

## Error Handling

Three levels of error handling:
1. **Network/API errors**: Caught in try/catch
2. **Display errors**: Red alert boxes
3. **Retry functionality**: "Réessayer" button

## Accessibility

- Semantic HTML (header, main, footer)
- Button elements for interactive items
- aria-expanded for expandable rows
- Keyboard navigation support
- Focus states with ring utilities
- High contrast text
