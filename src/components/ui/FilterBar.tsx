import FilterRow from "./FilterRow";
import FilterButton from "./FilterButton";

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
    { id: "today", label: "Aujourd'hui" },
    { id: "yesterday", label: "Hier" },
    { id: "lastWeek", label: "Moins d'une semaine" },
    { id: "lastMonth", label: "Moins d'un mois" },
    { id: "lastYear", label: "Moins d'un an" },
    { id: "all", label: "Tout" },
  ];

  const responseDateOptions: Array<{ id: ResponseDateFilter; label: string }> = [
    { id: "today", label: "Aujourd'hui" },
    { id: "tomorrow", label: "Demain" },
    { id: "nextWeek", label: "Moins d'une semaine" },
    { id: "nextMonth", label: "Moins d'un mois" },
    { id: "nextYear", label: "Moins d'un an" },
    { id: "all", label: "Tout" },
  ];

  const statusOptions: Array<{ id: StatusFilter; label: string }> = [
    { id: "all", label: "Tous" },
    { id: "new", label: "Nouveau" },
    { id: "analyzing", label: "En analyse" },
    { id: "in_progress", label: "Réponse en cours" },
    { id: "no_go", label: "No go" },
    { id: "lost", label: "Perdu" },
    { id: "won", label: "Gagné" },
  ];

  return (
    <div className="space-y-4">
      {/* Publication Date Filter */}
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

      {/* Response Date Filter */}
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

      {/* Status Filter */}
      <FilterRow label="Statut:">
        {statusOptions.map((option) => (
          <FilterButton
            key={option.id}
            label={option.label}
            count={counts.status[option.id]}
            isActive={status === option.id}
            onClick={() => onStatusChange(option.id)}
          />
        ))}
      </FilterRow>
    </div>
  );
}
