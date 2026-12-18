import Link from "next/link";
import EventForm, { emptyEventForm } from "@/components/admin/EventForm";

export default function NewEventPage() {
  return (
    <>
      <Link href="/admin" className="text-sm underline">
        Events
      </Link>
      <div className="mt-4 text-3xl font-black uppercase">Add event</div>
      <p className="mt-4">
        Saving an event does not email anyone. You can email members after it
        is on the site.
      </p>
      <EventForm mode="create" initial={emptyEventForm} />
    </>
  );
}
