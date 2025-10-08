import {
  getRestorableBlacklistedAOs,
  removeAOTracking,
} from "../../services/trackingApi";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

import { BOAMPRecord } from "../../types/boamp";
import { formatDateTime } from "../../utils/dateUtils";

interface DeletedAOsDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Dialog displaying deleted AOs with future due dates
 * Allows restoring AOs by removing their deleted status
 */
export default function DeletedAOsDialog({
  isOpen,
  onClose,
}: DeletedAOsDialogProps) {
  const [deletedAOs, setDeletedAOs] = useState<BOAMPRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadDeletedAOs();
    }
  }, [isOpen]);

  const loadDeletedAOs = async () => {
    setLoading(true);
    setError(null);
    try {
      const trackings = await getRestorableBlacklistedAOs();
      const records = trackings
        .filter((t) => t.record_data)
        .map((t) => t.record_data as BOAMPRecord);
      setDeletedAOs(records);
    } catch (err) {
      console.error("Error loading deleted AOs:", err);
      setError("Erreur lors du chargement des AOs supprimés");
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (idweb: string) => {
    try {
      await removeAOTracking(idweb);
      setDeletedAOs((prev) => prev.filter((ao) => ao.idweb !== idweb));
    } catch (err) {
      console.error("Error restoring AO:", err);
      setError("Erreur lors de la restauration de l'AO");
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black bg-opacity-50"
        onClick={onClose}
      />

      {/* Dialog */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[80vh] flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">
              AOs supprimés (échéance à venir)
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 transition-colors hover:text-gray-600"
              aria-label="Fermer"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 px-6 py-4 overflow-y-auto">
            {loading && (
              <div className="py-8 text-center text-gray-500">
                Chargement...
              </div>
            )}

            {error && (
              <div className="px-4 py-3 mb-4 text-red-700 border border-red-200 rounded bg-red-50">
                {error}
              </div>
            )}

            {!loading && !error && deletedAOs.length === 0 && (
              <div className="py-8 text-center text-gray-500">
                Aucun AO supprimé avec une échéance à venir
              </div>
            )}

            {!loading && !error && deletedAOs.length > 0 && (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th
                        scope="col"
                        className="px-3 py-2 text-xs font-medium tracking-wider text-left text-gray-700 uppercase"
                      >
                        Objet
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-2 text-xs font-medium tracking-wider text-left text-gray-700 uppercase"
                      >
                        Acheteur
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-2 text-xs font-medium tracking-wider text-left text-gray-700 uppercase"
                      >
                        Date limite
                      </th>
                      <th
                        scope="col"
                        className="w-32 px-3 py-2 text-xs font-medium tracking-wider text-left text-gray-700 uppercase"
                      >
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    <AnimatePresence mode="popLayout">
                      {deletedAOs.map((record) => (
                        <motion.tr
                          key={record.idweb}
                          layout
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          transition={{
                            duration: 0.2,
                            ease: "easeOut",
                            layout: { duration: 0.3 },
                          }}
                          className="transition-colors duration-150 hover:bg-gray-50"
                        >
                          <td className="px-3 py-2 text-sm text-left text-gray-900">
                            <div
                              className="max-w-xs truncate"
                              title={record.objet}
                            >
                              {record.objet}
                            </div>
                          </td>
                          <td className="px-3 py-2 text-sm text-left text-gray-700">
                            <div
                              className="max-w-xs truncate"
                              title={record.nomacheteur}
                            >
                              {record.nomacheteur}
                            </div>
                          </td>
                          <td className="px-3 py-2 text-sm text-left text-gray-700 whitespace-nowrap">
                            {formatDateTime(record.datelimitereponse)}
                          </td>
                          <td className="px-3 py-2 text-sm text-left">
                            <div className="flex items-center gap-2">
                              {record.url_avis && (
                                <a
                                  href={record.url_avis}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-1.5 text-gray-500 transition-colors duration-150 hover:text-indigo-600 hover:bg-indigo-50 rounded"
                                  title="Voir l'avis complet sur BOAMP (ouvre dans un nouvel onglet)"
                                  aria-label="Voir l'avis complet sur BOAMP"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <svg
                                    className="w-4 h-4"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                                    />
                                  </svg>
                                </a>
                              )}
                              <button
                                onClick={() => handleRestore(record.idweb)}
                                className="px-3 py-1 text-sm font-medium text-white transition-colors duration-150 bg-green-600 rounded hover:bg-green-700"
                                title="Restaurer cet AO"
                              >
                                Restaurer
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex justify-end px-6 py-4 border-t border-gray-200">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 transition-colors duration-200 bg-gray-100 rounded-md hover:bg-gray-200"
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
