"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import Button from "@/components/Button/Button";
import Input from "@/components/Input/Input";

export type EventFormValues = {
  title: string;
  date: string;
  time: string;
  location: string;
  address: string;
  mapLink: string;
  description: string;
  published: boolean;
};

export const emptyEventForm: EventFormValues = {
  title: "",
  date: "",
  time: "",
  location: "",
  address: "",
  mapLink: "",
  description: "",
  published: true,
};

async function readError(res: Response, fallback: string) {
  const body = (await res.json().catch(() => null)) as { error?: string } | null;
  return body?.error || fallback;
}

export default function EventForm({
  mode,
  slug,
  initial,
}: {
  mode: "create" | "edit";
  slug?: string;
  initial: EventFormValues;
}) {
  const router = useRouter();
  const [values, setValues] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  function update(field: keyof EventFormValues, value: string | boolean) {
    setValues((current) => ({ ...current, [field]: value }));
    setSaved(false);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setSaved(false);

    try {
      const res = await fetch(
        mode === "create" ? "/api/admin/events" : `/api/admin/events/${slug}`,
        {
          method: mode === "create" ? "POST" : "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(values),
        }
      );
      if (!res.ok) {
        setError(await readError(res, "Couldn't save that event."));
        return;
      }

      const body = (await res.json()) as { event: { calendarSlug: string } };
      if (mode === "create") {
        router.push(`/admin/events/${body.event.calendarSlug}?saved=1`);
        router.refresh();
        return;
      }
      setSaved(true);
      router.refresh();
    } catch {
      setError("Couldn't save that event.");
    } finally {
      setPending(false);
    }
  }

  async function onDelete() {
    if (!slug) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }

    setPending(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/events/${slug}`, { method: "DELETE" });
      if (!res.ok) {
        setError(await readError(res, "Couldn't delete that event."));
        setConfirmDelete(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Couldn't delete that event.");
      setConfirmDelete(false);
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-4">
      <Input
        id="event-title"
        label="Title"
        value={values.title}
        onChange={(event) => update("title", event.target.value)}
        required
        htmlRequired
        maxLength={120}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          id="event-date"
          label="Date"
          type="date"
          value={values.date}
          onChange={(event) => update("date", event.target.value)}
          required
          htmlRequired
        />
        <Input
          id="event-time"
          label="Time"
          type="time"
          value={values.time}
          onChange={(event) => update("time", event.target.value)}
        />
      </div>
      <Input
        id="event-location"
        label="Location"
        value={values.location}
        onChange={(event) => update("location", event.target.value)}
        maxLength={160}
      />
      <Input
        id="event-address"
        label="Address"
        value={values.address}
        onChange={(event) => update("address", event.target.value)}
        maxLength={200}
      />
      <Input
        id="event-map"
        label="Map link"
        type="url"
        value={values.mapLink}
        onChange={(event) => update("mapLink", event.target.value)}
        placeholder="https://"
        maxLength={500}
      />
      <Input
        id="event-description"
        as="textarea"
        label="Description"
        value={values.description}
        onChange={(event) => update("description", event.target.value)}
        rows={5}
        maxLength={2000}
      />

      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          className="mt-1"
          checked={values.published}
          onChange={(event) => update("published", event.target.checked)}
        />
        <span>Show on the public events page</span>
      </label>

      {error ? (
        <div className="rounded-md border border-red-400/70 bg-red-50 px-3 py-2 text-sm font-medium text-red-900" role="alert">
          {error}
        </div>
      ) : null}

      {saved ? (
        <div className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm">
          Saved.
          {values.published && slug ? (
            <>
              {" "}
              <Link href={`/admin/email?event=${slug}`} className="underline">
                Email members about this event
              </Link>
            </>
          ) : (
            " This draft is not on the public events page."
          )}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : mode === "create" ? "Add event" : "Save event"}
        </Button>
        {mode === "edit" ? (
          <button
            type="button"
            onClick={onDelete}
            disabled={pending}
            className="cursor-pointer px-2 py-2 text-sm text-red-800 underline disabled:opacity-50"
          >
            {confirmDelete ? "Delete this event" : "Delete"}
          </button>
        ) : null}
        {confirmDelete ? (
          <button
            type="button"
            onClick={() => setConfirmDelete(false)}
            className="cursor-pointer px-2 py-2 text-sm underline"
          >
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  );
}
