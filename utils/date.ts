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
 * Returns the current timestamp as a Date object.
 * Always use this when setting createdAt / updatedAt.
 */
export function now(): Date {
  return new Date();
}
