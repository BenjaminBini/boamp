/**
 * Application footer component
 */
export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-600">
            Données issues de{' '}
            <a
              href="https://boamp-datadila.opendatasoft.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-600 hover:text-indigo-800 font-medium underline"
            >
              BOAMP DataDila
            </a>
          </p>
          <p className="text-sm text-gray-500">
            Développé avec React + Vite + TypeScript + Tailwind CSS
          </p>
        </div>
      </div>
    </footer>
  );
}
