import type { Metadata } from "next";
import EventCard from "@/components/EventCard/EventCard";
import InviteForm from "@/components/InviteForm/InviteForm";
import RegistrationButtonModal from "@/components/RegistrationButtonModal/RegistrationButtonModal";
import {
  calendarDateInTimeZone,
  HOUSTON_TZ,
  isUpcoming,
} from "@/lib/event-dates";
import { listPublishedEvents, type StoredEvent } from "@/lib/events-store";

export const metadata: Metadata = {
  title: "Events | Houston Land Rovers",
  description: "Upcoming meets, drives, and events for Houston Land Rovers.",
};

// Recompute upcoming/past on each request so the split updates without redeploying.
export const dynamic = "force-dynamic";

function EventList({ items }: { items: StoredEvent[] }) {
  return (
    <ul className="mt-4">
      {items.map(({ published: _published, ...event }) => (
        <li key={event.calendarSlug}>
          <EventCard {...event} />
        </li>
      ))}
    </ul>
  );
}

export default async function EventsPage() {
  const events = await listPublishedEvents();
  const todayKey = calendarDateInTimeZone(new Date(), HOUSTON_TZ);
  const upcomingEvents = events.filter((event) =>
    isUpcoming(event.date, todayKey)
  );
  const pastEvents = events.filter(
    (event) => !isUpcoming(event.date, todayKey)
  );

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
