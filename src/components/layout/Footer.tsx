/**
 * Application footer component
 * Dark-themed to match the overall UI
 */
export default function Footer() {
  return (
    <footer className="bg-neutral-950 border-t border-neutral-900 mt-12">
      <div className="max-w-7xl mx-auto px-8 py-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-neutral-400">
            Données issues de{' '}
            <a
              href="https://boamp-datadila.opendatasoft.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary-400 hover:text-primary-300 font-medium underline"
            >
              BOAMP DataDila
            </a>
          </p>
          <p className="text-sm text-neutral-500">
            Développé avec React + Vite + TypeScript + Tailwind CSS
          </p>
        </div>
      </div>
    </footer>
  );
}
