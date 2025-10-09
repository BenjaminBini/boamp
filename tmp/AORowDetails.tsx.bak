import type { BOAMPRecord } from "../../types/boamp";
import { formatDate } from "../../utils/dateUtils";

interface AORowDetailsProps {
  record: BOAMPRecord;
  isExpanded: boolean;
}

/**
 * Detail item component for key-value pairs
 */
interface DetailItemProps {
  label: string;
  value?: string | React.ReactNode;
  children?: React.ReactNode;
}

function DetailItem({ label, value, children }: DetailItemProps) {
  return (
    <div className="text-left">
      <div className="text-xs font-medium tracking-wide text-left text-gray-500 uppercase">
        {label}
      </div>
      {children || (
        <div className="mt-1 text-sm text-left text-gray-900">
          {value || "N/A"}
        </div>
      )}
    </div>
  );
}

/**
 * Expanded details view of a BOAMP record (conditionally visible)
 */
export default function AORowDetails({
  record,
  isExpanded,
}: AORowDetailsProps) {
  return (
    <div
      className={`overflow-hidden transition-all duration-300 ease-in-out ${
        isExpanded ? "max-h-[2000px] opacity-100" : "max-h-0 opacity-0"
      }`}
    >
      <div className="px-4 pt-2 pb-4 text-left border-t border-gray-100">
        {/* Responsive 2-column grid: 1 column on mobile, 2 columns on md and up */}
        <div className="grid grid-cols-1 text-left md:grid-cols-2 gap-x-6 gap-y-3">
          <DetailItem label="ID Web" value={record.idweb} />
          <DetailItem label="Famille" value={record.famille_libelle} />
          <DetailItem label="Nature" value={record.nature_libelle} />
          <DetailItem label="Procédure" value={record.procedure_libelle} />
          <DetailItem label="Périmètre" value={record.perimetre} />
          {record.type_procedure && (
            <DetailItem
              label="Type de procédure"
              value={record.type_procedure}
            />
          )}
          <DetailItem
            label="Date de parution"
            value={formatDate(record.dateparution)}
          />
          <DetailItem
            label="Fin de diffusion"
            value={formatDate(record.datefindiffusion)}
          />
          {record.titulaire && (
            <DetailItem label="Titulaire" value={record.titulaire} />
          )}
          {record.type_marche && record.type_marche.length > 0 && (
            <DetailItem
              label="Type de marché"
              value={record.type_marche.join(", ")}
            />
          )}
        </div>

        {/* Full Width Items */}
        {record.descripteur_libelle &&
          record.descripteur_libelle.length > 0 && (
            <div className="mt-4 text-left">
              <DetailItem label="Descripteurs">
                <div className="flex flex-wrap items-start gap-2 mt-1">
                  {record.descripteur_libelle.map((desc, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 text-xs text-indigo-700 rounded-md bg-indigo-50"
                    >
                      {desc}
                    </span>
                  ))}
                </div>
              </DetailItem>
            </div>
          )}
      </div>
    </div>
  );
}
