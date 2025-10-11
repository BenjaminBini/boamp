import { useEffect, useRef, useState } from "react";

import type { AOTag } from "../../services/trackingApi";
import type { BOAMPRecord } from "../../types/boamp";
import Badge from "../ui/Badge";
import ExpandIndicator from "../ui/ExpandIndicator";
import FieldRow from "../ui/FieldRow";
import JsonTooltip from "../ui/JsonTooltip";
import SectionDivider from "../ui/SectionDivider";
import { formatDate } from "../../utils/dateUtils";
import { getStatusColors } from "../../utils/statusColors";

interface GridCardProps {
  record: BOAMPRecord;
  status?: AOTag | null;
  renderActions?: (record: BOAMPRecord) => React.ReactNode;
}

/**
 * GridCard - Modern card-based display for BOAMP records
 * Inspired by modern dark-themed grid layouts
 */
export default function GridCard({
  record,
  status,
  renderActions,
}: GridCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [height, setHeight] = useState<number | undefined>(0);
  const contentRef = useRef<HTMLDivElement>(null);

  // Measure and update the height of expandable content
  useEffect(() => {
    if (contentRef.current) {
      const resizeObserver = new ResizeObserver(() => {
        if (contentRef.current) {
          setHeight(contentRef.current.scrollHeight);
        }
      });

      resizeObserver.observe(contentRef.current);

      // Set initial height
      setHeight(contentRef.current.scrollHeight);

      return () => {
        resizeObserver.disconnect();
      };
    }
  }, []);

  // Extract key fields
  const objet = record.objet || "Sans objet";
  const typeMarche = record.type_marche?.join(", ") || "N/A";
  const organisme = record.nomacheteur || "Organisme inconnu";
  const dateLimite = record.datelimitereponse
    ? formatDate(record.datelimitereponse)
    : "Non spécifiée";
  const datePublication = record.dateparution
    ? formatDate(record.dateparution)
    : "Non spécifiée";

  // Map status to readable label
  const statusLabels: Record<AOTag, string> = {
    new: "New",
    analyzing: "Analyse",
    in_progress: "En cours",
    no_go: "No go",
    lost: "Perdu",
    won: "Gagné",
  };

  // Get colors for the current status
  const colors = getStatusColors(status || null);

  return (
    <div
      className="relative p-6 transition-all duration-300 border rounded-lg cursor-pointer group bg-neutral-900 border-neutral-800 hover:border-primary-500/50"
      onClick={() => setIsExpanded(!isExpanded)}
    >
      <Badge
        textColor={colors.badge}
        borderColor={colors.badgeBorder}
        bgColor={colors.badgeBg}
      >
        {status ? statusLabels[status] : "N/A"}
      </Badge>

      {/* Header with title */}
      <div className="mb-4">
        <h3 className={`text-white font-semibold text-lg transition-colors`}>
          {objet}
        </h3>
      </div>

      {/* Key information grid */}
      <div className="space-y-3 text-sm">
        <FieldRow
          label="Type:"
          value={<span className="font-medium">{typeMarche}</span>}
        />
        <FieldRow label="Organisme:" value={organisme} />
        <FieldRow label="Date limite:" value={dateLimite} highlight />

        {/* Expandable content with smooth height transition */}
        <div
          className="overflow-hidden transition-all duration-300 ease-in-out"
          style={{
            height: isExpanded ? height : 0,
          }}
        >
          <div ref={contentRef}>
            <div
              className={`pt-4 space-y-3 transition-opacity duration-200 ${
                isExpanded ? "opacity-100 delay-100" : "opacity-0"
              }`}
            >
              <SectionDivider />
              <FieldRow label="Publication:" value={datePublication} />

              {record.url_avis && (
                <FieldRow
                  label="Lien:"
                  value={
                    <a
                      href={record.url_avis}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:opacity-80"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Voir l'annonce
                    </a>
                  }
                />
              )}

              {record.descripteur_code &&
                record.descripteur_code.length > 0 && (
                  <FieldRow
                    label="Codes:"
                    value={
                      <div className="flex flex-wrap gap-1">
                        {record.descripteur_code.map(
                          (code: string, idx: number) => (
                            <span
                              key={idx}
                              className={`px-2 py-1 bg-neutral-800 text-xs rounded font-mono`}
                            >
                              {code}
                            </span>
                          )
                        )}
                      </div>
                    }
                  />
                )}

              {/* JSON data tooltip */}
              <div className="pt-2">
                <JsonTooltip data={record}>
                  <span className={` hover:opacity-80 text-xs underline`}>
                    Données complètes
                  </span>
                </JsonTooltip>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Actions (if provided) */}
      {renderActions && (
        <div className="pt-4 mt-4" onClick={(e) => e.stopPropagation()}>
          <SectionDivider />
          <div className="pt-4">{renderActions(record)}</div>
        </div>
      )}

      <ExpandIndicator isExpanded={isExpanded} />
    </div>
  );
}
