import Link from "next/link";
import { notFound } from "next/navigation";
import EmailComposer from "@/components/admin/EmailComposer";
import {
  calendarDateInTimeZone,
  compareEventDates,
  HOUSTON_TZ,
  isUpcoming,
} from "@/lib/event-dates";
import { getEvent, listPublishedEvents } from "@/lib/events-store";
import { eventsPageUrl, memberEmailNotice } from "@/lib/member-email";

const TEST_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function defaultTestRecipient(): string {
  const notify = process.env.NOTIFY_EMAIL?.trim() ?? "";
  return TEST_EMAIL_RE.test(notify) ? notify : "";
}

export default async function AdminEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ event?: string; template?: string }>;
}) {
  const params = await searchParams;
  const notice = memberEmailNotice();

  let title = "Write an email";
  let intro =
    "This goes to everyone who registered as a member. You'll review it before it sends.";
  let kind: "custom" | "event" | "upcoming" = "custom";
  let slug: string | undefined;
  let defaultSubject = "";
  let defaultMessage = "";
  let events: {
    title: string;
    date: string;
    time?: string;
    location?: string;
    address?: string;
    mapLink?: string;
    description?: string;
  }[] = [];
  let sendDisabledReason = notice;
  let testDisabledReason = process.env.RESEND_API_KEY
    ? null
    : "Test email isn't configured yet. RESEND_API_KEY needs to be set.";

  if (params.event) {
    const event = await getEvent(params.event);
    if (!event) notFound();
    kind = "event";
    slug = event.calendarSlug;
    title = "Email this event";
    intro = event.published
      ? "Members get this note plus the event details. Review it, then send."
      : "Publish this event before emailing members about it.";
    defaultSubject = `${event.title} | ${event.date}`;
    defaultMessage =
      "We've got an upcoming event and would love to see you there!";
    events = [event];
    sendDisabledReason =
      notice ??
      (event.published ? null : "Publish this event before emailing members.");
    if (!event.published) {
      testDisabledReason = "Publish this event before sending a test.";
    }
  } else if (params.template === "upcoming") {
    const todayKey = calendarDateInTimeZone(new Date(), HOUSTON_TZ);
    const upcoming = (await listPublishedEvents())
      .filter((event) => isUpcoming(event.date, todayKey))
      .sort((a, b) => compareEventDates(a.date, b.date));
    kind = "upcoming";
    title = "Email upcoming events";
    intro =
      "One email lists every upcoming event that is on the site. Review it, then send.";
    defaultSubject = "Upcoming Houston Land Rovers events";
    defaultMessage =
      "We've got some fun meetups planned - see what's coming up!";
    events = upcoming;
    sendDisabledReason =
      notice ??
      (upcoming.length
        ? null
        : "There are no upcoming events on the site yet.");
    if (upcoming.length === 0) {
      testDisabledReason = "There are no upcoming events on the site yet.";
    }
  }

  return (
    <>
      <Link href="/admin" className="text-sm underline">
        Events
      </Link>
      <div className="mt-4 text-3xl font-black uppercase">{title}</div>
      <p className="mt-4">{intro}</p>
      {kind !== "custom" ? (
        <Link
          href="/admin/email"
          className="mt-3 inline-block text-sm underline"
        >
          Write a different email
        </Link>
      ) : (
        <Link
          href="/admin/email?template=upcoming"
          className="mt-3 inline-block text-sm underline"
        >
          Use all upcoming events instead
        </Link>
      )}
      <EmailComposer
        kind={kind}
        slug={slug}
        defaultSubject={defaultSubject}
        defaultMessage={defaultMessage}
        events={events}
        eventsUrl={eventsPageUrl()}
        defaultTestTo={defaultTestRecipient()}
        sendDisabledReason={sendDisabledReason}
        testDisabledReason={testDisabledReason}
      />
    </>
  );
}
