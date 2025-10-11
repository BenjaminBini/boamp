import FilterRow from "./FilterRow";
import FilterButton from "./FilterButton";
import StatusFlowFilter from "./StatusFlowFilter";

export type PublicationDateFilter =
  | "today"
  | "yesterday"
  | "lastWeek"
  | "lastMonth"
  | "lastYear"
  | "all";

export type ResponseDateFilter =
  | "today"
  | "tomorrow"
  | "nextWeek"
  | "nextMonth"
  | "nextYear"
  | "all";

export type StatusFilter =
  | "all"
  | "new"
  | "analyzing"
  | "in_progress"
  | "no_go"
  | "lost"
  | "won";

interface FilterBarProps {
  publicationDate: PublicationDateFilter;
  responseDate: ResponseDateFilter;
  status: StatusFilter;
  onPublicationDateChange: (value: PublicationDateFilter) => void;
  onResponseDateChange: (value: ResponseDateFilter) => void;
  onStatusChange: (value: StatusFilter) => void;
  counts: {
    publicationDate: Record<PublicationDateFilter, number>;
    responseDate: Record<ResponseDateFilter, number>;
    status: Record<StatusFilter, number>;
  };
}

/**
 * FilterBar - Multi-row filter component for BOAMP records
 * Provides filters for publication date, response date, and status
 */
export default function FilterBar({
  publicationDate,
  responseDate,
  status,
  onPublicationDateChange,
  onResponseDateChange,
  onStatusChange,
  counts,
}: FilterBarProps) {
  const publicationDateOptions: Array<{ id: PublicationDateFilter; label: string }> = [
    { id: "all", label: "Tout" },
    { id: "today", label: "Aujourd'hui" },
    { id: "yesterday", label: "Hier" },
    { id: "lastWeek", label: "Moins d'une semaine" },
    { id: "lastMonth", label: "Moins d'un mois" },
    { id: "lastYear", label: "Moins d'un an" },
  ];

  const responseDateOptions: Array<{ id: ResponseDateFilter; label: string }> = [
    { id: "all", label: "Tout" },
    { id: "today", label: "Aujourd'hui" },
    { id: "tomorrow", label: "Demain" },
    { id: "nextWeek", label: "Moins d'une semaine" },
    { id: "nextMonth", label: "Moins d'un mois" },
    { id: "nextYear", label: "Moins d'un an" },
  ];

  return (
    <div className="w-full">
      {/* Desktop: Two-column grid | Mobile: Single column */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
        {/* Left Column: Status Filter (State Machine Visualization) */}
        <section className="space-y-2" aria-label="Status filter">
          <label className="text-sm font-medium text-neutral-400">Statut:</label>
          <StatusFlowFilter
            status={status}
            onStatusChange={onStatusChange}
            counts={counts.status}
          />
        </section>

        {/* Right Column: Date Filters (Stacked Vertically) */}
        <section className="space-y-6" aria-label="Date filters">
          {/* Publication Date Filter */}
          <div>
            <FilterRow label="Date de publication:">
              {publicationDateOptions.map((option) => (
                <FilterButton
                  key={option.id}
                  label={option.label}
                  count={counts.publicationDate[option.id]}
                  isActive={publicationDate === option.id}
                  onClick={() => onPublicationDateChange(option.id)}
                />
              ))}
            </FilterRow>
          </div>

          {/* Response Date Filter */}
          <div>
            <FilterRow label="Date de réponse:">
              {responseDateOptions.map((option) => (
                <FilterButton
                  key={option.id}
                  label={option.label}
                  count={counts.responseDate[option.id]}
                  isActive={responseDate === option.id}
                  onClick={() => onResponseDateChange(option.id)}
                />
              ))}
            </FilterRow>
          </div>
        </section>
      </div>
    </div>
  );
}
