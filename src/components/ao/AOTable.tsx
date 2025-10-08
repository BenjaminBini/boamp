import type { ReactNode } from "react";
import { AnimatePresence } from "framer-motion";
import type { BOAMPRecord } from "../../types/boamp";
import AORow from "./AORow";
import DeletedAOsDialog from "./DeletedAOsDialog";
import { useState } from "react";

interface AOTableProps {
  title: string;
  records: BOAMPRecord[];
  renderActions: (record: BOAMPRecord) => ReactNode;
  height?: string;
  emptyMessage?: string;
  showDeletedButton?: boolean;
}

/**
 * Unified table component for BOAMP records
 * Can be configured for different use cases (new AOs, tagged AOs, etc.)
 */
export default function AOTable({
  title,
  records,
  renderActions,
  height = "h-[600px]",
  emptyMessage = "Aucune annonce ne correspond aux critères de recherche.",
  showDeletedButton = false,
}: AOTableProps) {
  const [isDeletedDialogOpen, setIsDeletedDialogOpen] = useState(false);

  // Empty state
  if (records.length === 0) {
    return (
      <div
        className={`border border-gray-200 rounded-lg overflow-hidden ${height} flex flex-col`}
      >
        <div className="flex-shrink-0 px-4 py-3 border-b border-gray-200 bg-gray-50">
          <h3 className="text-sm font-semibold tracking-wider text-gray-700 uppercase">
            {title}
          </h3>
        </div>
        <div className="flex items-center justify-center flex-grow px-4 py-8 text-sm text-left text-gray-500 bg-white">
          {emptyMessage}
        </div>
      </div>
    );
  }

  // Main content
  return (
    <div className="space-y-8">
      {/* Fixed-height card with scrollable table */}
      <div
        className={`border border-gray-200 rounded-lg overflow-hidden ${height} flex flex-col`}
      >
        {/* Header */}
        <div className="flex-shrink-0 px-4 py-3 border-b border-gray-200 bg-gray-50">
          <h3 className="text-sm font-semibold tracking-wider text-gray-700 uppercase">
            {title} ({records.length})
          </h3>
        </div>

        {/* Scrollable table */}
        <div className="flex-grow overflow-y-auto">
          <table className="w-full divide-y divide-gray-200 table-auto">
            <thead className="sticky top-0 z-10 bg-gray-100">
              <tr>
                <th
                  scope="col"
                  className="w-12 px-4 py-3 pr-0 text-xs font-medium tracking-wider text-left text-gray-700 uppercase "
                ></th>
                <th
                  scope="col"
                  className="py-3 pr-4 text-xs font-medium tracking-wider text-left text-gray-700 uppercase"
                >
                  Appel d'offres
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-xs font-medium tracking-wider text-left text-gray-700 uppercase min-w-40"
                >
                  Date limite
                </th>
                <th
                  scope="col"
                  className="py-3 text-xs font-medium tracking-wider text-left text-gray-700 uppercase spx-4 "
                ></th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              <AnimatePresence>
                {records.map((record) => (
                  <AORow
                    key={record.idweb}
                    record={record}
                    renderActions={renderActions}
                  />
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>

      {/* View deleted AOs button (only for main table) */}
      {showDeletedButton && (
        <>
          <div className="flex justify-center pt-4">
            <button
              onClick={() => setIsDeletedDialogOpen(true)}
              className="px-4 py-2 text-sm font-medium text-gray-700 transition-colors duration-200 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            >
              Voir les derniers AO supprimés
            </button>
          </div>

          {/* Deleted AOs Dialog */}
          <DeletedAOsDialog
            isOpen={isDeletedDialogOpen}
            onClose={() => setIsDeletedDialogOpen(false)}
          />
        </>
      )}
    </div>
  );
}
