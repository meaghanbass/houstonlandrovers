import type { Metadata } from "next";
import EventCard from "@/components/EventCard/EventCard";
import InviteForm from "@/components/InviteForm/InviteForm";
import RegistrationButtonModal from "@/components/RegistrationButtonModal/RegistrationButtonModal";
import { events, type Event } from "@/data/events";

export const metadata: Metadata = {
  title: "Events | Houston Land Rovers",
  description: "Upcoming meets, drives, and events for Houston Land Rovers.",
};

// Recompute upcoming/past on each request so the split updates without redeploying.
export const dynamic = "force-dynamic";

const HOUSTON_TZ = "America/Chicago";

/** Calendar date string YYYY-MM-DD in the given timezone. */
function calendarDateInTimeZone(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function isUpcoming(event: Event, todayKey: string): boolean {
  // Parse at noon UTC so timezone conversion never shifts the calendar day.
  const cleanedDate = event.date.replace(/(\d+)(st|nd|rd|th)/i, "$1");
  const eventDate = new Date(`${cleanedDate} 12:00:00 GMT`);
  if (Number.isNaN(eventDate.getTime())) return true;
  const eventKey = calendarDateInTimeZone(eventDate, HOUSTON_TZ);
  return eventKey >= todayKey;
}

function EventList({ items }: { items: Event[] }) {
  return (
    <ul className="mt-4">
      {items.map((event) => (
        <li key={event.calendarSlug}>
          <EventCard {...event} />
        </li>
      ))}
    </ul>
  );
}

export default function EventsPage() {
  const todayKey = calendarDateInTimeZone(new Date(), HOUSTON_TZ);
  const upcomingEvents = events.filter((event) => isUpcoming(event, todayKey));
  const pastEvents = events.filter((event) => !isUpcoming(event, todayKey));

  return (
    <div className="mx-auto max-w-4xl px-6 pb-16 pt-24 md:px-10 md:pt-48">
      <div className="text-center text-balance">
        <h1>Events</h1>

        <p className="mt-4">
          We&apos;re currently planning events for the <b>Winter/Spring 2027</b>{" "}
          season.
        </p>

        <p className="mt-4">
          Take a sneak peak below at what we&apos;re planning - but check back
          soon for more details.
        </p>

        <p className="mt-4">
          In the meantime, register your interest below to be the first to know
          about upcoming events. Feel free to pitch us ideas for events
          you&apos;d like to see!
        </p>

        <div className="mt-8">
          <RegistrationButtonModal />
        </div>
      </div>

      <hr className="my-10 border-gray-300" />

      <h3 className="mt-8">Upcoming Events</h3>

      <EventList items={upcomingEvents} />

      <hr className="my-10 border-gray-300" />

      <h3 className="mt-8">Past Events</h3>

      <EventList items={pastEvents} />

      <InviteForm />
    </div>
  );
}
