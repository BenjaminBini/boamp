import { BOAMPRecord } from '../types/boamp';

/**
 * Date range filters for AO records
 */

export function getStartOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function getDateRanges() {
  const now = new Date();
  const today = getStartOfDay(now);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const lastWeek = new Date(today);
  lastWeek.setDate(lastWeek.getDate() - 7);

  const lastMonth = new Date(today);
  lastMonth.setDate(lastMonth.getDate() - 30);

  return {
    today,
    yesterday,
    lastWeek,
    lastMonth,
  };
}

export interface DateFilteredRecords {
  todayAndYesterday: BOAMPRecord[];
  lastWeek: BOAMPRecord[];
  lastMonth: BOAMPRecord[];
  before: BOAMPRecord[];
}

/**
 * Filter records by publication date into date ranges
 */
export function filterRecordsByPublicationDate(records: BOAMPRecord[]): DateFilteredRecords {
  const ranges = getDateRanges();

  const result: DateFilteredRecords = {
    todayAndYesterday: [],
    lastWeek: [],
    lastMonth: [],
    before: [],
  };

  records.forEach(record => {
    if (!record.dateparution) {
      result.before.push(record);
      return;
    }

    const publicationDate = new Date(record.dateparution);

    // Today and yesterday
    if (publicationDate >= ranges.yesterday) {
      result.todayAndYesterday.push(record);
    }
    // Last week (7 days ago to yesterday)
    else if (publicationDate >= ranges.lastWeek) {
      result.lastWeek.push(record);
    }
    // Last month (30 days ago to 7 days ago)
    else if (publicationDate >= ranges.lastMonth) {
      result.lastMonth.push(record);
    }
    // Before (older than 30 days)
    else {
      result.before.push(record);
    }
  });

  return result;
}
