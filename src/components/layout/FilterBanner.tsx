import { DESCRIPTEUR_CODES } from '../../constants/filters';

/**
 * Info banner showing active filters
 * Dark-themed, minimalist design with green accent
 */
export default function FilterBanner() {
  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-5">
      <div className="flex items-start gap-4">
        {/* Green indicator */}
        <div className="flex-shrink-0 mt-1">
          <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
        </div>
        <div className="text-sm text-neutral-300">
          <p className="font-semibold text-white mb-3">Filtres actifs</p>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-neutral-500">Descripteurs:</span>
              <div className="flex gap-1.5">
                {DESCRIPTEUR_CODES.map((code) => (
                  <span
                    key={code}
                    className="px-2 py-0.5 bg-neutral-800 text-primary-400 text-xs rounded font-mono"
                  >
                    {code}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-neutral-500">Date limite:</span>
              <span className="text-neutral-300">À partir d'aujourd'hui</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
