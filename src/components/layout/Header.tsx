/**
 * Application header component
 * Modern dark-themed design with green accent
 */
export default function Header() {
  return (
    <header className="bg-neutral-950 border-b border-neutral-900">
      <div className="max-w-7xl mx-auto px-8 py-8">
        <div className="flex items-center gap-4">
          {/* Green accent dot */}
          <div className="flex-shrink-0">
            <div className="w-3 h-3 bg-primary-500 rounded-full shadow-lg shadow-primary-500/50"></div>
          </div>
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-white">
              BOAMP Viewer
            </h1>
            <p className="text-sm text-neutral-500 mt-1 font-light">
              Bulletin Officiel des Annonces des Marchés Publics
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
