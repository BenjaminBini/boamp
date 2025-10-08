import { DocumentIcon } from '../icons';

/**
 * Application header component
 */
export default function Header() {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center gap-4">
          <div className="flex-shrink-0">
            <DocumentIcon className="w-10 h-10 text-indigo-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">BOAMP Viewer</h1>
            <p className="text-sm text-gray-600 mt-1">
              Bulletin Officiel des Annonces des Marchés Publics
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
