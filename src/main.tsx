import { StrictMode, useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import DateFilterDemo from './pages/DateFilterDemo.tsx'
import ErrorBoundary from './components/ui/ErrorBoundary.tsx'

// Simple hash-based routing
function Router() {
  const [hash, setHash] = useState(window.location.hash.slice(1));

  useEffect(() => {
    const handleHashChange = () => {
      setHash(window.location.hash.slice(1));
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  switch (hash) {
    case 'demo':
      return <DateFilterDemo />;
    default:
      return <App />;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <Router />
    </ErrorBoundary>
  </StrictMode>,
)
