import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { get, put } from "@vercel/blob";
import { events as seedEvents, type Event } from "@/data/events";
import { formatDisplayDate, formatDisplayTime } from "@/lib/event-dates";
import type { EventInput } from "@/lib/event-input";

const BLOB_PATH = "houston-land-rovers/events.json";
const LOCAL_PATH = path.join(process.cwd(), "data", "events.json");
const MAX_EVENTS = 200;

export class EventStoreError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "EventStoreError";
    this.status = status;
  }
}

export type StoredEvent = Event & { published: boolean };

export function eventStorageNotice(): string | null {
  if (process.env.BLOB_READ_WRITE_TOKEN) return null;
  if (process.env.VERCEL) {
    return "This deployment can't save events yet. In the Vercel project, open Storage, create a Blob store, and connect it. Then add the event again.";
  }
  return null;
}

let writeQueue: Promise<unknown> = Promise.resolve();

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = writeQueue.then(task, task);
  writeQueue = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}

function seed(): StoredEvent[] {
  return seedEvents.map((event) => normalize(event));
}

function normalize(event: Event): StoredEvent {
  return { ...event, published: event.published !== false };
}

function isOptionalString(value: unknown): boolean {
  return value === undefined || typeof value === "string";
}

function isEvent(value: unknown): value is Event {
  if (!value || typeof value !== "object") return false;
  const event = value as Event;
  return (
    typeof event.calendarSlug === "string" &&
    /^[a-z0-9-]+$/.test(event.calendarSlug) &&
    typeof event.title === "string" &&
    typeof event.date === "string" &&
    isOptionalString(event.time) &&
    isOptionalString(event.location) &&
    isOptionalString(event.address) &&
    isOptionalString(event.mapLink) &&
    isOptionalString(event.description) &&
    (event.published === undefined || typeof event.published === "boolean")
  );
}

function parseStored(text: string): StoredEvent[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new EventStoreError("Saved events could not be read.", 500);
  }

  if (!Array.isArray(parsed) || !parsed.every(isEvent)) {
    throw new EventStoreError("Saved events could not be read.", 500);
  }

  return parsed.map((event) => normalize(event));
}

async function readBlob(): Promise<StoredEvent[] | null> {
  const result = await get(BLOB_PATH, {
    access: "private",
    useCache: false,
  });

  if (!result) return null;
  if (result.statusCode !== 200 || !result.stream) {
    throw new EventStoreError("Saved events could not be read.", 500);
  }

  return parseStored(await new Response(result.stream).text());
}

async function readLocal(): Promise<StoredEvent[] | null> {
  try {
    return parseStored(await readFile(LOCAL_PATH, "utf8"));
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return null;
    }
    throw error;
  }
}

async function readEvents(): Promise<StoredEvent[]> {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    return (await readBlob()) ?? seed();
  }
  return (await readLocal()) ?? seed();
}

function assertWritable() {
  if (process.env.BLOB_READ_WRITE_TOKEN || !process.env.VERCEL) return;
  throw new EventStoreError(
    "This deployment can't save events yet. In the Vercel project, open Storage, create a Blob store, and connect it.",
    503
  );
}

async function writeEvents(events: StoredEvent[]) {
  assertWritable();
  const body = JSON.stringify(events, null, 2);

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    await put(BLOB_PATH, body, {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
      cacheControlMaxAge: 60,
    });
    return;
  }

  await mkdir(path.dirname(LOCAL_PATH), { recursive: true });
  const tempPath = `${LOCAL_PATH}.tmp`;
  await writeFile(tempPath, `${body}\n`, "utf8");
  await rename(tempPath, LOCAL_PATH);
}

function optional(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed || undefined;
}

function toStored(input: EventInput, calendarSlug: string): StoredEvent {
  return {
    calendarSlug,
    title: input.title,
    date: formatDisplayDate(input.date),
    published: input.published,
    ...(input.time ? { time: formatDisplayTime(input.time) } : {}),
    ...(optional(input.location) ? { location: optional(input.location) } : {}),
    ...(optional(input.address) ? { address: optional(input.address) } : {}),
    ...(optional(input.mapLink) ? { mapLink: optional(input.mapLink) } : {}),
    ...(optional(input.description)
      ? { description: optional(input.description) }
      : {}),
  };
}

function slugify(title: string, isoDate: string): string {
  const base = `${title} ${isoDate}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return base || "event";
}

function uniqueSlug(events: StoredEvent[], base: string): string {
  const taken = new Set(events.map((event) => event.calendarSlug));
  if (!taken.has(base)) return base;
  for (let index = 2; index < 1000; index += 1) {
    const next = `${base}-${index}`.slice(0, 80);
    if (!taken.has(next)) return next;
  }
  throw new EventStoreError("Choose a different title.");
}

export function listEvents(): Promise<StoredEvent[]> {
  return enqueue(readEvents);
}

export async function listPublishedEvents(): Promise<StoredEvent[]> {
  const events = await listEvents();
  return events.filter((event) => event.published);
}

export async function getEvent(slug: string): Promise<StoredEvent | null> {
  const events = await listEvents();
  return events.find((event) => event.calendarSlug === slug) ?? null;
}

export function createEvent(input: EventInput): Promise<StoredEvent> {
  return enqueue(async () => {
    const events = await readEvents();
    if (events.length >= MAX_EVENTS) {
      throw new EventStoreError("The event list is full.");
    }
    const event = toStored(input, uniqueSlug(events, slugify(input.title, input.date)));
    events.push(event);
    await writeEvents(events);
    return event;
  });
}

export function updateEvent(
  slug: string,
  input: EventInput
): Promise<StoredEvent> {
  return enqueue(async () => {
    const events = await readEvents();
    const index = events.findIndex((event) => event.calendarSlug === slug);
    if (index === -1) {
      throw new EventStoreError("Event not found.", 404);
    }
    const event = toStored(input, slug);
    events[index] = event;
    await writeEvents(events);
    return event;
  });
}

export function deleteEvent(slug: string): Promise<void> {
  return enqueue(async () => {
    const events = await readEvents();
    if (!events.some((event) => event.calendarSlug === slug)) {
      throw new EventStoreError("Event not found.", 404);
    }
    await writeEvents(events.filter((event) => event.calendarSlug !== slug));
  });
}
