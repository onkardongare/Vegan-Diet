// src/utils/date.ts
// Date helpers used by the sync engine for conflict resolution

/**
 * Returns true if `serverDate` is newer than `localDate`.
 * Used by syncEngine to decide whether to overwrite a local record.
 */
export function isNewer(serverDate: Date | string, localDate: Date): boolean {
  const server = new Date(serverDate).getTime();
  const local = localDate.getTime();
  return server > local;
}

/**
 * Format a Date to a human-readable string.
 * Example: "24 Feb 2026, 07:02 PM"
 */
export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Returns a local calendar date key in 'YYYY-MM-DD' format.
 * Uses local year/month/day so daily resets happen at local midnight.
 */
export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Formats a 'YYYY-MM-DD' key as 'Today', 'Yesterday', or 'Thu, 3 Dec 2026'.
 */
export function formatDayLabel(dateKey: string, todayKey: string = getLocalDateKey()): string {
  if (dateKey === todayKey) {
    return 'Today';
  }

  const [ty, tm, td] = todayKey.split('-').map(Number);
  const yesterdayDate = new Date(ty, tm - 1, td - 1);
  if (dateKey === getLocalDateKey(yesterdayDate)) {
    return 'Yesterday';
  }

  const [y, m, d] = dateKey.split('-').map(Number);
  const parsed = new Date(y, m - 1, d);
  return parsed.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Formats a Date to a compact local time string like '08:30 PM'.
 */
export function formatTimeOnly(date: Date | string): string {
  return new Date(date).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Returns the current timestamp as a Date object.
 * Always use this when setting createdAt / updatedAt.
 */
export function now(): Date {
  return new Date();
}
