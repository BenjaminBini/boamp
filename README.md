# BOAMP Viewer

A modern React application for viewing and browsing public procurement announcements from the French BOAMP (Bulletin Officiel des Annonces des Marchés Publics) database.

## Features

- **Real-time Data**: Fetches live data from the BOAMP OpenDataSoft API
- **Smart Filtering**: Pre-configured filters for specific descripteur codes (163, 186, 183) and future deadlines
- **Expandable Rows**: Click any announcement to see full details
- **Pagination**: Load more records with a "Load more" button showing remaining count
- **Responsive Design**: Built with Tailwind CSS for mobile and desktop
- **Type-Safe**: Full TypeScript coverage with proper interfaces
- **Modern Stack**: React 18 + Vite + TypeScript + Tailwind CSS

## Tech Stack

- **React 18.3** - Modern UI library with hooks
- **Vite 6.0** - Lightning-fast build tool and dev server
- **TypeScript 5.7** - Type-safe JavaScript
- **Tailwind CSS 3.4** - Utility-first CSS framework
- **BOAMP API** - Official French public procurement data

## Project Structure

```
boamp/
├── src/
│   ├── App.tsx                  # Main application component
│   ├── components/
│   │   ├── AORow.tsx           # Expandable row component
│   │   ├── AOTable.tsx         # Main table component with data fetching
│   │   └── LoadMoreButton.tsx  # Pagination button component
│   ├── services/
│   │   └── boampApi.ts         # API service with ODSQL filtering
│   ├── types/
│   │   └── boamp.ts            # TypeScript interfaces
│   ├── main.tsx                # Application entry point
│   ├── index.css               # Global styles with Tailwind directives
│   └── vite-env.d.ts           # Vite type definitions
├── index.html                   # HTML entry point
├── vite.config.ts              # Vite configuration
├── tsconfig.json               # TypeScript configuration
├── tailwind.config.js          # Tailwind CSS configuration
├── postcss.config.js           # PostCSS configuration
└── eslint.config.js            # ESLint configuration
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

Dependencies are already installed. If you need to reinstall:

```bash
npm install
```

### Development

Start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:5173` with hot module replacement enabled.

### Build

Create a production build:

```bash
npm run build
```

The optimized build will be output to the `dist/` directory.

### Preview

Preview the production build locally:

```bash
npm run preview
```

### Linting

Run ESLint to check code quality:

```bash
npm run lint
```

## API Integration

The application uses the BOAMP OpenDataSoft API:

- **Endpoint**: `https://boamp-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/boamp/records`
- **Query Language**: ODSQL (Opendatasoft Query Language)
- **Default Filters**:
  - `descripteur_code in ("163", "186", "183")` - Specific procurement categories
  - `datelimitereponse >= today` - Only show announcements with future deadlines

## Key Components

### AOTable
Main component that handles:
- Data fetching from the API
- Loading and error states
- Pagination logic
- Records display

### AORow
Expandable row component featuring:
- Click-to-expand functionality
- Smooth transitions
- Detailed information display
- Status badges with color coding
- External link to full announcement

### LoadMoreButton
Smart pagination button that:
- Shows remaining records count
- Displays loading spinner
- Hides when no more records available

## Data Fields

Each BOAMP record includes:
- **objet**: Announcement title/object
- **nomacheteur**: Buyer organization name
- **datelimitereponse**: Response deadline
- **dateparution**: Publication date
- **datefindiffusion**: End of distribution date
- **etat**: Status (publié, archivé, annulé)
- **descripteur_code/libelle**: Category descriptors
- **type_marche**: Contract type
- **procedure_libelle**: Procedure type
- **nature_libelle**: Nature of the contract
- And more...

## Data Source

Data is provided by [BOAMP DataDila](https://boamp-datadila.opendatasoft.com), the official source for French public procurement announcements.

## License

MIT
