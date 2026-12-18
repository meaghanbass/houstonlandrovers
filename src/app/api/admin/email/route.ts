import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  calendarDateInTimeZone,
  compareEventDates,
  HOUSTON_TZ,
  isUpcoming,
} from "@/lib/event-dates";
import { getEvent, listPublishedEvents } from "@/lib/events-store";
import {
  buildCustomEmail,
  buildEventEmail,
  buildUpcomingEmail,
  memberEmailNotice,
  sendMemberBroadcast,
  sendTestEmail,
} from "@/lib/member-email";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_REQUEST_BYTES = 20_000;
const MAX_SUBJECT = 150;
const MAX_MESSAGE = 5_000;
const MAX_EMAIL_LENGTH = 254;
const RATE_LIMIT = 10;
const TEST_RATE_LIMIT = 15;
const RATE_WINDOW_MS = 60 * 60 * 1_000;

type AttemptWindow = {
  count: number;
  resetsAt: number;
};

const sendAttempts = new Map<string, AttemptWindow>();
const testAttempts = new Map<string, AttemptWindow>();

function tooMany(attempts: Map<string, AttemptWindow>, limit: number): boolean {
  const now = Date.now();
  const current = attempts.get("admin");
  if (!current || current.resetsAt <= now) {
    attempts.set("admin", { count: 1, resetsAt: now + RATE_WINDOW_MS });
    return false;
  }
  if (current.count >= limit) return true;
  current.count += 1;
  return false;
}

function cleanSubject(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\r\n]+/g, " ").trim().slice(0, MAX_SUBJECT);
}

function cleanMessage(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/\u0000/g, "").trim().slice(0, MAX_MESSAGE);
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > MAX_REQUEST_BYTES) {
    return NextResponse.json({ error: "Request is too large." }, { status: 413 });
  }

  let body: {
    kind?: unknown;
    slug?: unknown;
    subject?: unknown;
    message?: unknown;
    confirm?: unknown;
    testTo?: unknown;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const testTo =
    typeof body.testTo === "string" ? body.testTo.trim().toLowerCase() : "";
  const isTest = testTo.length > 0;

  if (isTest) {
    if (testTo.length > MAX_EMAIL_LENGTH || !EMAIL_RE.test(testTo)) {
      return NextResponse.json(
        { error: "Enter a valid email address for the test." },
        { status: 400 }
      );
    }
    if (!process.env.RESEND_API_KEY) {
      return NextResponse.json(
        { error: "Test email isn't configured yet. RESEND_API_KEY needs to be set." },
        { status: 503 }
      );
    }
  } else if (body.confirm !== true) {
    return NextResponse.json(
      { error: "Confirm the email before sending it." },
      { status: 400 }
    );
  } else {
    const notice = memberEmailNotice();
    if (notice) {
      return NextResponse.json({ error: notice }, { status: 503 });
    }
  }

  const subject = cleanSubject(body.subject);
  const message = cleanMessage(body.message);

  async function deliver(email: Awaited<ReturnType<typeof buildCustomEmail>>) {
    if (isTest) {
      if (tooMany(testAttempts, TEST_RATE_LIMIT)) {
        return NextResponse.json(
          { error: "Too many test emails were sent in the last hour." },
          { status: 429 }
        );
      }
      await sendTestEmail(email, testTo);
      return NextResponse.json({ ok: true, test: true });
    }

    if (tooMany(sendAttempts, RATE_LIMIT)) {
      return NextResponse.json(
        { error: "Too many emails were sent in the last hour." },
        { status: 429 }
      );
    }
    await sendMemberBroadcast(email);
    return NextResponse.json({ ok: true });
  }

  try {
    if (body.kind === "custom") {
      if (!subject) {
        return NextResponse.json({ error: "A subject is required." }, { status: 400 });
      }
      if (!message) {
        return NextResponse.json({ error: "A message is required." }, { status: 400 });
      }
      return await deliver(buildCustomEmail(subject, message));
    }

    if (body.kind === "event") {
      const slug = typeof body.slug === "string" ? body.slug : "";
      const event = /^[a-z0-9-]+$/.test(slug) ? await getEvent(slug) : null;
      if (!event) {
        return NextResponse.json({ error: "Event not found." }, { status: 404 });
      }
      if (!event.published) {
        return NextResponse.json(
          { error: "Publish this event before emailing members." },
          { status: 400 }
        );
      }
      const eventSubject = subject || `${event.title} · ${event.date}`;
      return await deliver(buildEventEmail(event, eventSubject, message));
    }

    if (body.kind === "upcoming") {
      const todayKey = calendarDateInTimeZone(new Date(), HOUSTON_TZ);
      const upcoming = (await listPublishedEvents())
        .filter((event) => isUpcoming(event.date, todayKey))
        .sort((a, b) => compareEventDates(a.date, b.date));
      if (upcoming.length === 0) {
        return NextResponse.json(
          { error: "There are no upcoming events on the site yet." },
          { status: 400 }
        );
      }
      const digestSubject = subject || "Upcoming Houston Land Rovers events";
      return await deliver(buildUpcomingEmail(upcoming, digestSubject, message));
    }

    return NextResponse.json({ error: "Unknown email type." }, { status: 400 });
  } catch (error) {
    console.error("[admin/email]", error);
    return NextResponse.json(
      {
        error: isTest
          ? "The test could not be sent."
          : "The email could not be sent. Nothing was delivered.",
      },
      { status: 502 }
    );
  }
}
