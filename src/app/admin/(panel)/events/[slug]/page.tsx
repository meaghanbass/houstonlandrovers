import Link from "next/link";
import { notFound } from "next/navigation";
import EventForm, { type EventFormValues } from "@/components/admin/EventForm";
import { displayDateToIso, displayTimeToInput } from "@/lib/event-dates";
import { getEvent, type StoredEvent } from "@/lib/events-store";

function toFormValues(event: StoredEvent): EventFormValues {
  return {
    title: event.title,
    date: displayDateToIso(event.date),
    time: displayTimeToInput(event.time),
    location: event.location ?? "",
    address: event.address ?? "",
    mapLink: event.mapLink ?? "",
    description: event.description ?? "",
    published: event.published,
  };
}

export default async function EditEventPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { slug } = await params;
  const { saved } = await searchParams;
  const event = await getEvent(slug);
  if (!event) notFound();

  return (
    <>
      <Link href="/admin" className="text-sm underline">
        Events
      </Link>
      <div className="mt-4 text-3xl font-black uppercase">Edit event</div>
      <p className="mt-4">{event.title}</p>

      {saved === "1" ? (
        <div className="mt-4 border border-gray-300 bg-white px-3 py-2 text-sm">
          Saved.
          {event.published ? (
            <>
              {" "}
              <Link
                href={`/admin/email?event=${event.calendarSlug}`}
                className="underline"
              >
                Email members about this event
              </Link>
            </>
          ) : (
            " This draft is not on the public events page."
          )}
        </div>
      ) : null}

      <EventForm mode="edit" slug={event.calendarSlug} initial={toFormValues(event)} />
    </>
  );
}
