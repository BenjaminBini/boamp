/**
 * Date filtering utilities for BOAMP records
 */

import type { BOAMPRecord } from '../types/boamp';
import type { PublicationDateFilter, ResponseDateFilter } from '../components/ui/FilterBar';

/**
 * Check if a date falls within the publication date filter range
 */
export function matchesPublicationDateFilter(
  dateString: string | undefined,
  filter: PublicationDateFilter
): boolean {
  if (filter === 'all') return true;
  if (!dateString) return false;

  const date = new Date(dateString);
  const now = new Date();

  // Reset time to midnight for accurate day comparison
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const recordDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  const diffMs = today.getTime() - recordDate.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  switch (filter) {
    case 'today':
      return diffDays === 0;
    case 'yesterday':
      return diffDays === 1;
    case 'lastWeek':
      return diffDays >= 0 && diffDays <= 7;
    case 'lastMonth':
      return diffDays >= 0 && diffDays <= 30;
    case 'lastYear':
      return diffDays >= 0 && diffDays <= 365;
    default:
      return true;
  }
}

/**
 * Check if a date falls within the response date filter range
 */
export function matchesResponseDateFilter(
  dateString: string | undefined,
  filter: ResponseDateFilter
): boolean {
  if (filter === 'all') return true;
  if (!dateString) return false;

  const date = new Date(dateString);
  const now = new Date();

  // Reset time to midnight for accurate day comparison
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const recordDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  const diffMs = recordDate.getTime() - today.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  switch (filter) {
    case 'today':
      return diffDays === 0;
    case 'tomorrow':
      return diffDays === 1;
    case 'nextWeek':
      return diffDays >= 0 && diffDays <= 7;
    case 'nextMonth':
      return diffDays >= 0 && diffDays <= 30;
    case 'nextYear':
      return diffDays >= 0 && diffDays <= 365;
    default:
      return true;
  }
}

/**
 * Filter records by publication date
 */
export function filterByPublicationDate(
  records: BOAMPRecord[],
  filter: PublicationDateFilter
): BOAMPRecord[] {
  if (filter === 'all') return records;
  return records.filter(record => matchesPublicationDateFilter(record.dateparution, filter));
}

/**
 * Filter records by response date
 */
export function filterByResponseDate(
  records: BOAMPRecord[],
  filter: ResponseDateFilter
): BOAMPRecord[] {
  if (filter === 'all') return records;
  return records.filter(record => matchesResponseDateFilter(record.datelimitereponse, filter));
}

/**
 * Calculate counts for each publication date filter
 */
export function calculatePublicationDateCounts(
  records: BOAMPRecord[]
): Record<PublicationDateFilter, number> {
  const filters: PublicationDateFilter[] = ['today', 'yesterday', 'lastWeek', 'lastMonth', 'lastYear', 'all'];
  const counts: Record<PublicationDateFilter, number> = {
    today: 0,
    yesterday: 0,
    lastWeek: 0,
    lastMonth: 0,
    lastYear: 0,
    all: records.length,
  };

  for (const filter of filters) {
    if (filter !== 'all') {
      counts[filter] = filterByPublicationDate(records, filter).length;
    }
  }

  return counts;
}

/**
 * Calculate counts for each response date filter
 */
export function calculateResponseDateCounts(
  records: BOAMPRecord[]
): Record<ResponseDateFilter, number> {
  const filters: ResponseDateFilter[] = ['today', 'tomorrow', 'nextWeek', 'nextMonth', 'nextYear', 'all'];
  const counts: Record<ResponseDateFilter, number> = {
    today: 0,
    tomorrow: 0,
    nextWeek: 0,
    nextMonth: 0,
    nextYear: 0,
    all: records.length,
  };

  for (const filter of filters) {
    if (filter !== 'all') {
      counts[filter] = filterByResponseDate(records, filter).length;
    }
  }

  return counts;
}
