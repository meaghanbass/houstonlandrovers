"use client";

import Link from "next/link";
import { type FormEvent, useMemo, useState } from "react";
import Button from "@/components/Button/Button";
import Input from "@/components/Input/Input";
import {
  emailPreviewDocument,
  renderMemberEmailHtml,
} from "@/lib/email-template";

type PreviewEvent = {
  calendarSlug?: string;
  title: string;
  date: string;
  time?: string;
  location?: string;
  address?: string;
  mapLink?: string;
  description?: string;
};

export default function EmailComposer({
  kind,
  slug,
  defaultSubject,
  defaultMessage,
  events,
  eventsUrl,
  defaultTestTo,
  sendDisabledReason,
  testDisabledReason,
}: {
  kind: "custom" | "event" | "upcoming";
  slug?: string;
  defaultSubject: string;
  defaultMessage: string;
  events: PreviewEvent[];
  eventsUrl: string;
  defaultTestTo: string;
  sendDisabledReason: string | null;
  testDisabledReason: string | null;
}) {
  const [subject, setSubject] = useState(defaultSubject);
  const [message, setMessage] = useState(defaultMessage);
  const [reviewing, setReviewing] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [testTo, setTestTo] = useState(defaultTestTo);
  const [testPending, setTestPending] = useState(false);
  const [testNotice, setTestNotice] = useState<string | null>(null);
  const [testError, setTestError] = useState<string | null>(null);
  const previewDocument = useMemo(
    () =>
      emailPreviewDocument(
        renderMemberEmailHtml({
          message,
          events: kind === "custom" ? [] : events,
          eventsUrl,
        })
      ),
    [events, eventsUrl, kind, message]
  );

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!reviewing) {
      setReviewing(true);
      return;
    }

    setPending(true);
    try {
      const res = await fetch("/api/admin/email", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          kind,
          slug,
          subject,
          message,
          confirm: true,
        }),
      });
      const body = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (!res.ok) {
        setError(body?.error || "The email could not be sent.");
        return;
      }
      setSent(true);
    } catch {
      setError("The email could not be sent.");
    } finally {
      setPending(false);
    }
  }

  async function sendTest() {
    if (testPending || pending || testDisabledReason) return;
    setTestError(null);
    setTestNotice(null);
    setTestPending(true);
    try {
      const res = await fetch("/api/admin/email", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          kind,
          slug,
          subject,
          message,
          testTo,
        }),
      });
      const body = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (!res.ok) {
        setTestError(body?.error || "The test could not be sent.");
        return;
      }
      setTestNotice(
        `Test sent to ${testTo.trim()}. Only that address received it.`
      );
    } catch {
      setTestError("The test could not be sent.");
    } finally {
      setTestPending(false);
    }
  }

  if (sent) {
    return (
      <div className="mt-8 border border-gray-300 bg-white p-4">
        <p className="text-black!">The email is on its way to club members.</p>
        <Link href="/admin" className="mt-4 inline-block text-sm underline">
          Back to events
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-4">
      <Input
        id="email-subject"
        label="Subject"
        value={subject}
        onChange={(event) => {
          setSubject(event.target.value);
          setReviewing(false);
        }}
        required
        htmlRequired
        maxLength={150}
        disabled={pending}
      />
      <Input
        id="email-message"
        as="textarea"
        label={kind === "custom" ? "Message" : "Note"}
        value={message}
        onChange={(event) => {
          setMessage(event.target.value);
          setReviewing(false);
        }}
        rows={6}
        maxLength={5000}
        required={kind === "custom"}
        htmlRequired={kind === "custom"}
        disabled={pending}
      />

      <div>
        <div className="mb-2 text-sm font-bold uppercase">Preview</div>
        <div className="overflow-hidden border border-gray-300 bg-white">
          <div className="border-b border-gray-300 px-4 py-3 text-sm">
            <div>
              <span className="font-bold text-black">From </span>
              Houston Land Rovers
            </div>
            <div>
              <span className="font-bold text-black">Subject </span>
              {subject.trim() || "No subject"}
            </div>
          </div>
          <iframe
            title="Email preview"
            sandbox=""
            srcDoc={previewDocument}
            className="h-180 w-full bg-[#f4f3f2]"
          />
        </div>
        <p className="mt-2 text-sm">
          This is the email members receive. A member with a first name sees
          that name instead of “there.”
        </p>
      </div>

      <div className="border border-gray-300 p-4">
        <Input
          id="test-email"
          type="email"
          label="Send a test to"
          value={testTo}
          onChange={(event) => {
            setTestTo(event.target.value);
            setTestNotice(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              void sendTest();
            }
          }}
          autoComplete="email"
          disabled={testPending || pending}
          maxLength={254}
          inputClassName="bg-white"
        />
        <p className="mt-2 text-sm">
          This sends the preview to that address only. Club members are not
          emailed.
        </p>
        {testDisabledReason ? (
          <div
            className="mt-3 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
            role="status"
          >
            {testDisabledReason}
          </div>
        ) : null}
        {testError ? (
          <div
            className="mt-3 rounded-md border border-red-400/70 bg-red-50 px-3 py-2 text-sm font-medium text-red-900"
            role="alert"
          >
            {testError}
          </div>
        ) : null}
        {testNotice ? (
          <div
            className="mt-3 rounded-md border border-yellow-500/70 bg-yellow-200 px-3 py-2 text-sm"
            role="status"
          >
            {testNotice}
          </div>
        ) : null}
        <Button
          type="button"
          className="mt-3"
          onClick={() => void sendTest()}
          disabled={testPending || pending || Boolean(testDisabledReason)}
        >
          {testPending ? "Sending test…" : "Send test"}
        </Button>
      </div>

      {reviewing ? (
        <div className="border border-gray-300 bg-white p-4 text-sm">
          <div className="font-bold text-black">
            This sends to everyone who registered as a member.
          </div>
          <p className="mt-2">From: Houston Land Rovers</p>
          <p>Subject: {subject}</p>
        </div>
      ) : null}

      {sendDisabledReason ? (
        <div
          className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
          role="status"
        >
          {sendDisabledReason}
        </div>
      ) : null}

      {error ? (
        <div
          className="rounded-md border border-red-400/70 bg-red-50 px-3 py-2 text-sm font-medium text-red-900"
          role="alert"
        >
          {error}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="submit"
          disabled={pending || testPending || Boolean(sendDisabledReason)}
        >
          {pending
            ? "Sending…"
            : reviewing
            ? "Send to members"
            : "Review email"}
        </Button>
        {reviewing ? (
          <button
            type="button"
            onClick={() => setReviewing(false)}
            disabled={pending}
            className="cursor-pointer px-2 py-2 text-sm underline disabled:opacity-50"
          >
            Back
          </button>
        ) : null}
      </div>
    </form>
  );
}
