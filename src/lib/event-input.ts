export type EventInput = {
  title: string;
  date: string;
  time: string;
  location: string;
  address: string;
  mapLink: string;
  description: string;
  published: boolean;
};

const LIMITS = {
  title: 120,
  location: 160,
  address: 200,
  mapLink: 500,
  description: 2000,
} as const;

function asTrimmed(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function isTime(value: string): boolean {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return false;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours <= 23 && minutes <= 59;
}

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function parseEventInput(
  body: unknown
): { ok: true; value: EventInput } | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Invalid event." };
  }

  const record = body as Record<string, unknown>;
  const title = asTrimmed(record.title, LIMITS.title);
  const date = asTrimmed(record.date, 10);
  const time = asTrimmed(record.time, 5);
  const location = asTrimmed(record.location, LIMITS.location);
  const address = asTrimmed(record.address, LIMITS.address);
  const mapLink = asTrimmed(record.mapLink, LIMITS.mapLink);
  const description = asTrimmed(record.description, LIMITS.description);

  if (!title) return { ok: false, error: "A title is required." };
  if (!isIsoDate(date)) return { ok: false, error: "A valid date is required." };
  if (time && !isTime(time)) return { ok: false, error: "Enter a valid time." };
  if (mapLink && !isHttpUrl(mapLink)) {
    return { ok: false, error: "The map link must be an http or https URL." };
  }
  if (typeof record.published !== "boolean") {
    return { ok: false, error: "Choose whether this event is on the site." };
  }

  return {
    ok: true,
    value: {
      title,
      date,
      time,
      location,
      address,
      mapLink,
      description,
      published: record.published,
    },
  };
}
