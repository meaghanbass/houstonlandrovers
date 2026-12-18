export const HOUSTON_TZ = "America/Chicago";

/** Calendar date string YYYY-MM-DD in the given timezone. */
export function calendarDateInTimeZone(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/** YYYY-MM-DD for a display date like "July 25th 2026", or null when it won't parse. */
export function eventDateKey(dateLabel: string): string | null {
  const cleanedDate = dateLabel.replace(/(\d+)(st|nd|rd|th)/i, "$1");
  const eventDate = new Date(`${cleanedDate} 12:00:00 GMT`);
  if (Number.isNaN(eventDate.getTime())) return null;
  return calendarDateInTimeZone(eventDate, "UTC");
}

export function isUpcoming(dateLabel: string, todayKey: string): boolean {
  const eventKey = eventDateKey(dateLabel);
  if (!eventKey) return true;
  return eventKey >= todayKey;
}

export function compareEventDates(a: string, b: string): number {
  const aKey = eventDateKey(a) ?? "9999-99-99";
  const bKey = eventDateKey(b) ?? "9999-99-99";
  return aKey.localeCompare(bKey);
}

function ordinal(day: number): string {
  const rem100 = day % 100;
  if (rem100 >= 11 && rem100 <= 13) return "th";
  switch (day % 10) {
    case 1:
      return "st";
    case 2:
      return "nd";
    case 3:
      return "rd";
    default:
      return "th";
  }
}

/** "2026-07-25" → "July 25th 2026". */
export function formatDisplayDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day));
  const monthName = new Intl.DateTimeFormat("en-US", {
    month: "long",
    timeZone: "UTC",
  }).format(utc);
  return `${monthName} ${day}${ordinal(day)} ${year}`;
}

/** "July 25th 2026" → "2026-07-25". Empty string when it won't parse. */
export function displayDateToIso(dateLabel: string): string {
  return eventDateKey(dateLabel) ?? "";
}

/** "14:30" → "2:30 PM". */
export function formatDisplayTime(value: string): string {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return "";
  let hours = Number(match[1]);
  const minutes = match[2];
  const suffix = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${hours}:${minutes} ${suffix}`;
}

/** "10:00 AM" → "10:00". Empty string when it won't parse. */
export function displayTimeToInput(value?: string): string {
  if (!value) return "";
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(value.trim());
  if (!match) return "";
  let hours = Number(match[1]);
  const minutes = match[2];
  const suffix = match[3].toUpperCase();
  if (suffix === "PM" && hours < 12) hours += 12;
  if (suffix === "AM" && hours === 12) hours = 0;
  return `${String(hours).padStart(2, "0")}:${minutes}`;
}
