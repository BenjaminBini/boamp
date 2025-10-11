/**
 * Shared types for unified date range filtering
 */

export type RelativeDateOption = 'today' | '7d' | '30d' | '90d' | 'year' | 'all';

export interface RelativeDateRange {
  type: 'days' | 'months' | 'year' | 'all';
  value: number;
}

export interface DateRangeCombination {
  id: string;
  label: string;
  publication: RelativeDateOption;
  response: RelativeDateOption;
}

export interface DateRangeFilterProps {
  onRangeChange: (pubRange: RelativeDateRange, respRange: RelativeDateRange) => void;
  defaultPubRange?: RelativeDateRange;
  defaultRespRange?: RelativeDateRange;
}

export interface TimelinePreset {
  id: string;
  name: string;
  icon: string;
  pubDays: number;
  respDays: number;
}

export interface TimelineActivityData {
  pastCounts: { daysAgo: number; count: number }[];
  futureCounts: { daysAhead: number; count: number }[];
}

/**
 * Convert RelativeDateOption to days count
 */
export function dateOptionToDays(option: RelativeDateOption): number {
  switch (option) {
    case 'today':
      return 0;
    case '7d':
      return 7;
    case '30d':
      return 30;
    case '90d':
      return 90;
    case 'year':
      return 365;
    case 'all':
      return 9999; // Effectively "all"
  }
}

/**
 * Convert days count to human-readable label
 */
export function formatDaysLabel(days: number, isPast: boolean): string {
  if (days === 0) return "Aujourd'hui";
  if (days === 1) return isPast ? "Hier" : "Demain";
  if (days <= 7) return isPast ? `${days} derniers jours` : `${days} prochains jours`;
  if (days <= 30) return isPast ? "Dernier mois" : "Prochain mois";
  if (days <= 90) return isPast ? "3 derniers mois" : "3 prochains mois";
  if (days <= 365) return isPast ? "Dernière année" : "Prochaine année";
  return "Tout";
}
