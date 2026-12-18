import Link from "next/link";
import {
  calendarDateInTimeZone,
  compareEventDates,
  HOUSTON_TZ,
  isUpcoming,
} from "@/lib/event-dates";
import {
  eventStorageNotice,
  listEvents,
  type StoredEvent,
} from "@/lib/events-store";

function EventRow({ event }: { event: StoredEvent }) {
  return (
    <li className="border border-gray-300 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="font-bold">{event.title}</div>
          <p className="mt-1 text-sm">
            {event.date}
            {event.time ? ` | ${event.time}` : ""}
          </p>
          {event.location ? <p className="text-sm">{event.location}</p> : null}
        </div>
        <div className="text-xs font-bold uppercase tracking-wide">
          {event.published ? "On the site" : "Draft"}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-4 text-sm">
        <Link
          href={`/admin/events/${event.calendarSlug}`}
          className="underline"
        >
          Edit
        </Link>
        {event.published ? (
          <Link
            href={`/admin/email?event=${event.calendarSlug}`}
            className="underline"
          >
            Email members
          </Link>
        ) : (
          <span>Publish to email members</span>
        )}
      </div>
    </li>
  );
}

function EventSection({
  title,
  events,
}: {
  title: string;
  events: StoredEvent[];
}) {
  return (
    <section className="mt-10">
      <div className="text-2xl font-black uppercase">{title}</div>
      {events.length === 0 ? (
        <p className="mt-4">None yet.</p>
      ) : (
        <ul className="mt-4 flex flex-col gap-4">
          {events.map((event) => (
            <EventRow key={event.calendarSlug} event={event} />
          ))}
        </ul>
      )}
    </section>
  );
}

export default async function AdminHomePage() {
  const events = await listEvents();
  const todayKey = calendarDateInTimeZone(new Date(), HOUSTON_TZ);
  const upcoming = events
    .filter((event) => isUpcoming(event.date, todayKey))
    .sort((a, b) => compareEventDates(a.date, b.date));
  const past = events
    .filter((event) => !isUpcoming(event.date, todayKey))
    .sort((a, b) => compareEventDates(b.date, a.date));
  const notice = eventStorageNotice();

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="text-3xl font-black uppercase">Events</div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/events/new"
            className="bg-black px-4 py-2 text-sm text-white"
          >
            Add event
          </Link>
          <Link
            href="/admin/email?template=upcoming"
            className="border border-black px-4 py-2 text-sm"
          >
            Email upcoming
          </Link>
          <Link
            href="/admin/email"
            className="border border-black px-4 py-2 text-sm"
          >
            Write an email
          </Link>
        </div>
      </div>

      {notice ? (
        <div
          className="mt-6 border border-gray-300 bg-white px-3 py-2 text-sm"
          role="status"
        >
          {notice}
        </div>
      ) : null}

      <EventSection title="Upcoming" events={upcoming} />
      <EventSection title="Past" events={past} />
    </>
  );
}
