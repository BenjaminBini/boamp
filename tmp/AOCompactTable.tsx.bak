import { BOAMPRecord } from '../../types/boamp';
import { formatDateTime } from '../../utils/dateUtils';
import { getStatusColor } from '../../utils/statusUtils';
import { ExternalLinkIcon } from '../icons';
import { AOTag } from '../../services/trackingApi';

interface AOCompactTableProps {
  records: BOAMPRecord[];
  onTagChange: (idweb: string, tag: AOTag) => void;
  onDiscard: (idweb: string) => void;
}

/**
 * Compact table component for displaying BOAMP records
 * Displays key information in a dense, scannable format
 */
export default function AOCompactTable({ records, onTagChange, onDiscard }: AOCompactTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border border-gray-200 divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th
              scope="col"
              className="px-4 py-2 text-left text-xs font-medium text-gray-700 uppercase tracking-wider"
            >
              Objet
            </th>
            <th
              scope="col"
              className="px-4 py-2 text-left text-xs font-medium text-gray-700 uppercase tracking-wider"
            >
              Acheteur
            </th>
            <th
              scope="col"
              className="px-4 py-2 text-left text-xs font-medium text-gray-700 uppercase tracking-wider"
            >
              Date limite
            </th>
            <th
              scope="col"
              className="px-4 py-2 text-left text-xs font-medium text-gray-700 uppercase tracking-wider"
            >
              État
            </th>
            <th
              scope="col"
              className="px-4 py-2 text-left text-xs font-medium text-gray-700 uppercase tracking-wider"
            >
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {records.map((record) => (
            <tr
              key={record.idweb}
              className="hover:bg-gray-50 transition-colors duration-150"
            >
              {/* Objet - allows line breaks */}
              <td className="px-4 py-3 text-sm text-gray-900 text-left">
                <div className="max-w-xs" title={record.objet}>
                  {record.objet}
                </div>
              </td>

              {/* Nom acheteur */}
              <td className="px-4 py-3 text-sm text-gray-700 text-left">
                <div className="max-w-xs truncate" title={record.nomacheteur}>
                  {record.nomacheteur}
                </div>
              </td>

              {/* Date limite */}
              <td className="px-4 py-3 text-sm text-gray-700 whitespace-nowrap text-left">
                {formatDateTime(record.datelimitereponse)}
              </td>

              {/* État badge */}
              <td className="px-4 py-3 text-sm text-left">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                    record.etat
                  )}`}
                >
                  {record.etat}
                </span>
              </td>

              {/* Actions cell */}
              <td className="px-4 py-3 text-sm text-left">
                <div className="flex items-center gap-2">
                  {/* Tag dropdown */}
                  <select
                    className="text-xs border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value && value !== '') {
                        onTagChange(record.idweb, value as AOTag);
                      }
                    }}
                    defaultValue=""
                  >
                    <option value="">Sélectionner...</option>
                    <option value="Réponse en cours">Réponse en cours</option>
                    <option value="Analyse négative">Analyse négative</option>
                    <option value="Gagné">Gagné</option>
                    <option value="Perdu">Perdu</option>
                  </select>

                  {/* Discard button */}
                  <button
                    onClick={() => onDiscard(record.idweb)}
                    className="text-gray-400 hover:text-red-600 transition-colors duration-150 p-1"
                    title="Écarter cet AO"
                  >
                    <span className="text-lg leading-none">×</span>
                  </button>

                  {/* View link */}
                  <a
                    href={record.url_avis}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 hover:underline transition-colors duration-150"
                    title="Voir l'avis complet"
                  >
                    <span>Voir</span>
                    <ExternalLinkIcon className="w-4 h-4" />
                  </a>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Empty state */}
      {records.length === 0 && (
        <div className="text-left py-12 text-gray-500 bg-white border-t border-gray-200">
          Aucun enregistrement à afficher
        </div>
      )}
    </div>
  );
}
