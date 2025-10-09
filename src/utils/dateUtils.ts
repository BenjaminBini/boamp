/**
 * Date formatting utilities
 */

/**
 * Format date string to French locale format
 */
export const formatDate = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return dateString;
  }
};

/**
 * Format date string to compact French format (dd/mm/yyyy)
 */
export const formatDateCompact = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  } catch {
    return dateString;
  }
};

/**
 * Format datetime string to French locale format with time
 */
export const formatDateTime = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateString;
  }
};

/**
 * Format time only from datetime string
 */
export const formatTime = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    return date.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
};

/**
 * Calculate relative time from now to a future date
 * Returns format: "dans n années m mois j jours kh lm as"
 */
export const getRelativeTime = (dateString: string): string => {
  try {
    const targetDate = new Date(dateString);
    const now = new Date();
    const diff = targetDate.getTime() - now.getTime();

    // If date is in the past
    if (diff < 0) {
      return 'Expiré';
    }

    const totalSeconds = Math.floor(diff / 1000);
    const totalMinutes = Math.floor(totalSeconds / 60);
    const totalHours = Math.floor(totalMinutes / 60);
    const totalDays = Math.floor(totalHours / 24);

    // Calculate years, months, days
    const years = Math.floor(totalDays / 365);
    const remainingDaysAfterYears = totalDays % 365;
    const months = Math.floor(remainingDaysAfterYears / 30);
    const days = remainingDaysAfterYears % 30;

    // Calculate hours, minutes, seconds from remaining time
    const hours = totalHours % 24;
    const minutes = totalMinutes % 60;
    const seconds = totalSeconds % 60;

    // Build the string
    const parts: string[] = [];

    if (years > 0) parts.push(`${years} ${years > 1 ? 'années' : 'année'}`);
    if (months > 0) parts.push(`${months} mois`);
    if (days > 0) parts.push(`${days} ${days > 1 ? 'jours' : 'jour'}`);
    if (hours > 0 || (years === 0 && months === 0)) parts.push(`${hours}h`);
    if (minutes > 0 || (years === 0 && months === 0 && days === 0)) parts.push(`${minutes}m`);
    parts.push(`${seconds}s`);

    return `dans\n${parts.join(' ')}`;
  } catch {
    return dateString;
  }
};

export type DateGroup = 'today' | 'yesterday' | 'lastWeek' | 'lastMonth' | 'lastYear' | 'previously';

/**
 * Categorize a publication date into time-based groups
 */
export const getDateGroup = (dateString: string): DateGroup => {
  try {
    const date = new Date(dateString);
    const now = new Date();

    // Reset time to midnight for accurate day comparison
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const pubDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

    const diffMs = today.getTime() - pubDate.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'today';
    if (diffDays === 1) return 'yesterday';
    if (diffDays <= 7) return 'lastWeek';
    if (diffDays <= 30) return 'lastMonth';
    if (diffDays <= 365) return 'lastYear';
    return 'previously';
  } catch {
    return 'previously';
  }
};

/**
 * Get display title for a date group
 */
export const getDateGroupTitle = (group: DateGroup): string => {
  const titles: Record<DateGroup, string> = {
    today: "Aujourd'hui",
    yesterday: 'Hier',
    lastWeek: 'Cette semaine',
    lastMonth: 'Ce mois-ci',
    lastYear: 'Cette année',
    previously: 'Précédemment',
  };
  return titles[group];
};
