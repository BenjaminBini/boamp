import StatusFlowFilter from "./StatusFlowFilter";
import CompactDateSelector from "./CompactDateSelector";
import type { RelativeDateRange } from "../../types/dateRange";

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
  // Convert RelativeDateRange to filter types
  const handleDateRangeChange = (pubRange: RelativeDateRange, respRange: RelativeDateRange) => {
    // Map publication range to PublicationDateFilter
    const pubFilter = mapToPublicationFilter(pubRange);
    if (pubFilter) {
      onPublicationDateChange(pubFilter);
    }

    // Map response range to ResponseDateFilter
    const respFilter = mapToResponseFilter(respRange);
    if (respFilter) {
      onResponseDateChange(respFilter);
    }
  };

  // Helper functions to map between types
  const mapToPublicationFilter = (range: RelativeDateRange): PublicationDateFilter => {
    if (range.type === 'all') return 'all';
    if (range.value === 0) return 'today';
    if (range.value === 1) return 'yesterday';
    if (range.value === 7) return 'lastWeek';
    if (range.value === 30) return 'lastMonth';
    if (range.value >= 90) return 'lastYear';
    return 'all';
  };

  const mapToResponseFilter = (range: RelativeDateRange): ResponseDateFilter => {
    if (range.type === 'all') return 'all';
    if (range.value === 0) return 'today';
    if (range.value === 1) return 'tomorrow';
    if (range.value === 7) return 'nextWeek';
    if (range.value === 30) return 'nextMonth';
    if (range.value >= 90) return 'nextYear';
    return 'all';
  };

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

        {/* Right Column: Date Filters (Compact Selector) */}
        <section aria-label="Date filters">
          <CompactDateSelector
            onRangeChange={handleDateRangeChange}
            defaultPubRange={{ type: 'days', value: 30 }}
            defaultRespRange={{ type: 'days', value: 90 }}
          />
        </section>
      </div>
    </div>
  );
}
