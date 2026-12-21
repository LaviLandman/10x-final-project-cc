/**
 * Formats the API's joinedAt date ("2026-03-01") as month and year ("March 2026"),
 * as the profile shows it (specs/stage-2.md section 4.2). The date is read in UTC, so the
 * month never shifts with the browser's time zone. Returns the text unchanged if it is not a date.
 */
export function formatMonthYear(date: string): string {
  const time = new Date(`${date}T00:00:00Z`).getTime();
  if (Number.isNaN(time)) return date;
  return new Date(time).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}
