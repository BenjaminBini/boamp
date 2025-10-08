import { forwardRef, type ReactNode } from "react";
import { motion } from "framer-motion";
import type { BOAMPRecord } from "../../types/boamp";
import RelativeTime from "./RelativeTime";
import ExternalLink from "./ExternalLink";

interface AORowProps {
  record: BOAMPRecord;
  renderActions: (record: BOAMPRecord) => ReactNode;
}

/**
 * Unified row component for AO tables
 * Displays: name, ID, customer, publication date, relative time, and custom actions
 * Animated with Framer Motion for smooth enter/exit transitions
 * Uses forwardRef to properly handle refs from AnimatePresence
 */
const AORow = forwardRef<HTMLTableRowElement, AORowProps>(
  ({ record, renderActions }, ref) => {
    const formatDateCompact = (dateString: string): string => {
      try {
        const date = new Date(dateString);
        return date.toLocaleDateString("fr-FR", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        });
      } catch {
        return dateString;
      }
    };

    return (
      <motion.tr
        ref={ref}
        layout
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, x: -20 }}
        transition={{
          duration: 0.2,
          ease: "easeOut",
          layout: { duration: 0.3 },
        }}
        className="transition-colors duration-150 hover:bg-gray-50"
      >
        {/* External Link */}
        <td className="text-center">
          {record.url_avis && <ExternalLink href={record.url_avis} />}
        </td>

        {/* Appel d'offres - Name, ID, Customer, Publication date */}
        <td className="py-3 pr-4 overflow-hidden text-left">
          <div className="space-y-1">
            <div className="overflow-hidden text-xs text-gray-600">
              <span className="font-semibold">{record.idweb}</span>
              <span className="mx-1">•</span>
              <span>publié le {formatDateCompact(record.dateparution)}</span>
            </div>
            <div
              className="text-sm font-semibold text-gray-900"
              title={record.objet}
            >
              {record.objet}
            </div>
            <div className="overflow-hidden text-xs text-gray-600">
              <span
                className="inline align-bottom break-word"
                title={record.nomacheteur}
              >
                {record.nomacheteur}
              </span>
            </div>
            <div className="text-xs text-gray-500"></div>
          </div>
        </td>

        {/* Date limite - Relative time */}
        <td className="px-4 py-3 text-sm text-left text-gray-700">
          <RelativeTime dateString={record.datelimitereponse} />
        </td>

        {/* Actions */}
        <td className="px-4 py-3 text-sm text-left">{renderActions(record)}</td>
      </motion.tr>
    );
  }
);

AORow.displayName = "AORow";

export default AORow;
