/**
 * Formats an ISO date as a short relative time ("Just now", "5m ago", "3h ago", "2d ago"),
 * or as a short calendar date ("Nov 2, 2026") when it is a week old or more.
 * Returns "Recently" for an invalid date instead of "NaNm ago".
 */
export function formatRelativeTime(isoDate: string, now: number = Date.now()): string {
  const time = new Date(isoDate).getTime();
  if (Number.isNaN(time)) return 'Recently';

  const diffMin = Math.floor((now - time) / 60_000);
  const diffHours = Math.floor(diffMin / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(time).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
