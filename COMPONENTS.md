# Component Documentation

## Architecture Overview

```
App.tsx (Main Container)
   │
   ├── Header (BOAMP Viewer Title)
   ├── FilterBanner (Active Filter Display)
   ├── FilterBar (Multi-dimensional Filtering)
   │
   └── ColumnContainer (Kanban Layout)
        ├── New AOs Column
        │    ├── SectionTitle ("Nouveaux AOs")
        │    └── GridCard[] (with AnalyzeButton)
        │
        ├── Analyzing Column
        │    ├── SectionTitle ("En analyse")
        │    └── GridCard[] (with InProgressButton)
        │
        ├── In Progress Column
        │    ├── SectionTitle ("En cours")
        │    └── GridCard[] (with Won/Lost/NoGoButtons)
        │
        └── Final Status Columns
             ├── Won Column (GridCard[] with RemoveTagButton)
             ├── Lost Column (GridCard[] with RemoveTagButton)
             └── No Go Column (GridCard[] with RemoveTagButton)
```

## Core Components

### App.tsx (Main Container)

- **State Management**: Tag-based organization with separate arrays per status
- **Data Flow**: Fetches from BOAMP API, checks tracking API, organizes by tags
- **Layout**: Responsive kanban-style layout with filtering
- **Key State**:
  ```tsx
  const [newRecords, setNewRecords] = useState<BOAMPRecord[]>([]);
  const [analyzingRecords, setAnalyzingRecords] = useState<BOAMPRecord[]>([]);
  const [inProgressRecords, setInProgressRecords] = useState<BOAMPRecord[]>([]);
  // ... etc for each status
  ```

### GridCard.tsx (Record Display)

- **Purpose**: Modern card-based display for individual AO records
- **Features**:
  - Expandable content with Framer Motion animations
  - Status badges with color coding
  - Action buttons based on current status
  - JSON tooltip for debugging
- **Props**:
  - `record: BOAMPRecord` - The AO data
  - `status?: AOTag` - Current tracking status
  - `renderActions?: (record) => ReactNode` - Action buttons to render
- **Expansion**: Uses ResizeObserver for dynamic height measurement

### Action Button Components

Each status transition has its own component for clear separation of concerns:

**AnalyzeButton.tsx**

- **Purpose**: Move AO from "new" to "analyzing" status
- **Styling**: Blue button with analysis icon
- **API Call**: `setAOStatus(idweb, 'analyzing', record)`

**InProgressButton.tsx**

- **Purpose**: Move AO from "analyzing" to "in_progress" status
- **Styling**: Orange button with progress icon
- **API Call**: `setAOStatus(idweb, 'in_progress', record)`

**WonButton.tsx / LostButton.tsx / NoGoButton.tsx**

- **Purpose**: Move AO to final status (won/lost/no_go)
- **Styling**: Green/Red/Gray buttons respectively
- **API Call**: `setAOStatus(idweb, status, record)`

**RemoveTagButton.tsx**

- **Purpose**: Remove status/tag, return AO to untagged state
- **Styling**: Minimal X button
- **API Call**: `removeAOTag(idweb)`

**DeleteButton.tsx**

- **Purpose**: Soft delete (discard) an AO
- **Styling**: Red delete button with confirmation
- **API Call**: `discardAO(idweb, record)`

### UI Components

**FilterBar.tsx**

- **Purpose**: Multi-dimensional filtering interface
- **Features**:
  - Publication date filter (today, yesterday, last week, etc.)
  - Response date filter (today, tomorrow, next week, etc.)
  - Status filter (all, new, analyzing, etc.)
  - Real-time record counts for each filter option
- **State**: Controlled by parent App.tsx
- **Layout**: Multiple FilterRow components

**Badge.tsx**

- **Purpose**: Status indicators with consistent styling
- **Variants**: Color-coded based on status (new, analyzing, etc.)
- **Props**: `variant: string`, `children: ReactNode`

**LoadingSpinner.tsx**

- **Purpose**: Loading states throughout the application
- **Styling**: Spinning icon with consistent sizing

**Toast.tsx**

- **Purpose**: User feedback for actions (success/error notifications)
- **Features**: Auto-dismiss, positioned fixed
- **Usage**: Triggered after API operations

### Layout Components

**ColumnContainer.tsx**

- **Purpose**: Kanban-style layout for organizing AOs by status
- **Features**: Responsive grid with columns for each status
- **Layout**: CSS Grid with auto-fitting columns
- **Props**: `children: ReactNode`

**Header.tsx / Footer.tsx**

- **Purpose**: Application header and footer
- **Content**: Branding, navigation, meta information

**FilterBanner.tsx**

- **Purpose**: Display active filters at top of interface
- **Features**: Shows which filters are currently applied
- **Styling**: Dismissible banner with filter summary

### Services

**trackingApi.ts**

- **Purpose**: Backend API client for AO tracking operations
- **Key Functions**:
  - `getAOTracking(idweb)` - Get tracking info for an AO
  - `setAOTag(idweb, tag, record)` - Set status/tag for an AO
  - `discardAO(idweb, record)` - Soft delete an AO
  - `getAllAOsByTag(tag)` - Get all AOs with specific tag
- **Types**: `AOTag`, `AOTracking` interfaces
- **Base URL**: `http://localhost:3001/api`

### Utilities

**dateFilters.ts**

- **Purpose**: Date filtering logic for publication and response dates
- **Functions**:
  - `matchesPublicationDateFilter()` - Check if date matches filter
  - `matchesResponseDateFilter()` - Check if date matches filter
  - `filterByPublicationDate()` - Filter array by publication date
  - `filterByResponseDate()` - Filter array by response date
  - `calculatePublicationDateCounts()` - Count records per date filter
  - `calculateResponseDateCounts()` - Count records per date filter

**statusColors.ts**

- **Purpose**: Color mapping for different AO statuses
- **Usage**: Consistent color coding across badges and UI elements

**dateUtils.ts**

- **Purpose**: Date formatting and manipulation utilities
- **Functions**: `formatDate()`, `isDateInPast()`, etc.

### Types

**boamp.ts**

- **BOAMPRecord**: Individual AO record structure from external API
- **BOAMPApiResponse**: API response wrapper with total_count and results
- **BOAMPError**: Error structure for API failures
- **AOTag**: Union type for status values (`'new' | 'analyzing' | 'in_progress' | 'won' | 'lost' | 'no_go'`)
- **AOTracking**: Internal tracking data with idweb, tag, discarded flag, record_data

## Data Flow

```
User Opens App
     ↓
App.tsx useEffect
     ↓
1. Fetch from BOAMP API (external data)
2. Fetch tracking info from backend API (status/tags)
     ↓
Organize records by tag into separate state arrays
     ↓
Render ColumnContainer with GridCards organized by status
     ↓
User clicks action button (e.g., AnalyzeButton)
     ↓
API call to set status: setAOStatus(idweb, 'analyzing', record)
     ↓
Re-fetch and reorganize state
     ↓
UI updates: record moves from "new" column to "analyzing" column
```

## State Management Pattern

### Tag-Based Organization

Instead of filtering a single array, the app maintains separate arrays for each status:

```tsx
// Not this (single array with filtering)
const [records, setRecords] = useState<BOAMPRecord[]>([]);
const filteredRecords = records.filter((r) => r.status === "analyzing");

// But this (separate arrays by tag)
const [newRecords, setNewRecords] = useState<BOAMPRecord[]>([]);
const [analyzingRecords, setAnalyzingRecords] = useState<BOAMPRecord[]>([]);
```

This approach enables:

- Immediate UI updates without re-filtering
- Clear separation of concerns
- Kanban-style visual organization
- Efficient rendering (only affected columns re-render)

## Styling & Animation

### Tailwind CSS Conventions

- **Color Palette**: Blue for primary actions, grays for neutrals
- **Status Colors**: Green (won), red (lost), blue (in_progress), gray (no_go)
- **Responsive Design**: Mobile-first with breakpoints
- **Spacing**: Consistent spacing scale using Tailwind utilities

### Framer Motion Animations

- **GridCard Expansion**: Smooth height animations using `animate` prop
- **Enter/Exit**: Cards animate in/out when moving between columns
- **Configuration**:
  ```tsx
  animate={{ height: isExpanded ? height : 'auto' }}
  transition={{ duration: 0.3, ease: 'easeInOut' }}
  ```

### Component Patterns

#### Expandable Content

```tsx
const [isExpanded, setIsExpanded] = useState(false);
const [height, setHeight] = useState<number | undefined>(0);
const contentRef = useRef<HTMLDivElement>(null);

useEffect(() => {
  if (contentRef.current) {
    setHeight(contentRef.current.scrollHeight);
  }
}, [isExpanded]);
```

#### Action Button Pattern

```tsx
interface ActionButtonProps {
  record: BOAMPRecord;
  onSuccess?: () => void;
  className?: string;
}

const AnalyzeButton = ({ record, onSuccess }: ActionButtonProps) => {
  const handleClick = async () => {
    await setAOStatus(record.idweb, "analyzing", record);
    onSuccess?.();
  };
  // ...
};
```

## Error Handling

### API Error Handling

- Try-catch blocks around all API calls
- Toast notifications for user feedback
- Graceful degradation when backend unavailable
- Retry mechanisms for transient failures

### Loading States

- Individual button loading states during API calls
- Global loading spinner for initial data fetch
- Skeleton states for better perceived performance

## Accessibility

- **Semantic HTML**: Proper heading hierarchy, button elements
- **ARIA Labels**: Screen reader support for interactive elements
- **Keyboard Navigation**: Tab order and focus management
- **Color Contrast**: WCAG AA compliant color combinations
- **Focus States**: Visible focus indicators with ring utilities

## Performance Considerations

- **Memoization**: React.memo for expensive components
- **Efficient Re-renders**: Only affected columns update when status changes
- **ResizeObserver**: Efficient height measurement for animations
- **Debounced Filtering**: Prevent excessive API calls during filter changes

This component architecture provides a scalable, maintainable structure for the AO tracking system with clear separation of concerns and modern React patterns.
