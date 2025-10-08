import { DESCRIPTEUR_CODES } from '../../constants/filters';
import { InfoCircleIcon } from '../icons';

/**
 * Info banner showing active filters
 */
export default function FilterBanner() {
  return (
    <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4 mb-6">
      <div className="flex items-start gap-3">
        <InfoCircleIcon className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-indigo-900 text-left">
          <p className="font-medium mb-1">Filtres actifs</p>
          <ul className="list-disc list-inside space-y-1 text-indigo-800 text-left">
            <li>Descripteurs: {DESCRIPTEUR_CODES.join(', ')}</li>
            <li>Date limite de réponse: à partir d'aujourd'hui</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
