import AOActions from "./AOActions";
import AOMetadata from "./AOMetadata";
import type { BOAMPRecord } from "../../types/boamp";
import { ChevronDownIcon } from "../icons";

interface AORowSummaryProps {
  record: BOAMPRecord;
  isExpanded: boolean;
  onToggle: () => void;
  statusColor: string;
  onStartAnalysis?: (idweb: string) => void;
  onDelete?: (idweb: string) => void;
}

/**
 * Summary view of a BOAMP record (always visible, clickable)
 */
export default function AORowSummary({
  record,
  isExpanded,
  onToggle,
  statusColor,
  onStartAnalysis,
  onDelete,
}: AORowSummaryProps) {
  return (
    <div className="p-4">
      <div
        role="button"
        onClick={onToggle}
        className="w-full text-left rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        aria-expanded={isExpanded}
      >
        <div className="flex items-start justify-between gap-4">
          {/* Main content area */}
          <div className="flex-1 min-w-0 space-y-3">
            {/* Client/Organisme */}
            <div className="text-sm font-medium text-gray-500">
              {record.nomacheteur}
            </div>

            {/* Subject/Object */}
            <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
              {record.objet || "Sans titre"}
            </h3>

            {/* Metadata row */}
            <AOMetadata record={record} />
          </div>

          {/* Status and expand indicator */}
          <div className="flex items-center flex-shrink-0 gap-2">
            <span
              className={`px-3 py-1 rounded-full text-xs font-medium ${statusColor}`}
            >
              {record.etat}
            </span>
            <ChevronDownIcon
              className={`w-5 h-5 text-gray-500 transition-transform duration-200 ${
                isExpanded ? "rotate-180" : ""
              }`}
            />
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <AOActions
        idweb={record.idweb}
        urlAvis={record.url_avis}
        onStartAnalysis={onStartAnalysis}
        onDelete={onDelete}
      />
    </div>
  );
}
