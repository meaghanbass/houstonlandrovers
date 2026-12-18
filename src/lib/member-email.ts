import {
  emailPreviewDocument,
  renderMemberEmailHtml,
  type EmailEventDetails,
} from "@/lib/email-template";
import type { StoredEvent } from "@/lib/events-store";
import { isHttpUrl } from "@/lib/event-input";

const FROM = "Houston Land Rovers <notifications@houstonlandrovers.com>";

export function memberEmailNotice(): string | null {
  if (process.env.RESEND_API_KEY && process.env.RESEND_SEGMENT_ID) return null;
  return "Member email isn't configured yet. RESEND_API_KEY and RESEND_SEGMENT_ID need to be set.";
}

function siteOrigin(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

export function eventsPageUrl(): string {
  return `${siteOrigin()}/events`;
}

function eventText(event: EmailEventDetails): string {
  const lines = [event.title, `Date: ${event.date}`];
  if (event.time) lines.push(`Time: ${event.time}`);
  if (event.location) lines.push(`Location: ${event.location}`);
  if (event.address) lines.push(`Address: ${event.address}`);
  if (event.mapLink && isHttpUrl(event.mapLink)) lines.push(event.mapLink);
  if (event.description) lines.push("", event.description);
  return lines.join("\n");
}

function textLayout(body: string): string {
  return [
    "Hi {{{contact.first_name|there}}},",
    "",
    body.trim(),
    "",
    `View events: ${eventsPageUrl()}`,
  ].join("\n");
}

export type MemberEmail = {
  subject: string;
  html: string;
  text: string;
  name: string;
};

function memberHtml(message: string, events: EmailEventDetails[]): string {
  return renderMemberEmailHtml({
    message,
    events,
    eventsUrl: eventsPageUrl(),
  });
}

export function buildCustomEmail(subject: string, message: string): MemberEmail {
  return {
    subject,
    html: memberHtml(message, []),
    text: textLayout(message),
    name: `Custom: ${subject}`.slice(0, 120),
  };
}

export function buildEventEmail(
  event: StoredEvent,
  subject: string,
  message: string
): MemberEmail {
  const textNote = message.trim() ? `${message.trim()}\n\n` : "";
  return {
    subject,
    html: memberHtml(message, [event]),
    text: textLayout(`${textNote}${eventText(event)}`),
    name: `Event: ${event.title}`.slice(0, 120),
  };
}

export function buildUpcomingEmail(
  upcoming: StoredEvent[],
  subject: string,
  message: string
): MemberEmail {
  const textNote = message.trim() ? `${message.trim()}\n\n` : "";
  return {
    subject,
    html: memberHtml(message, upcoming),
    text: textLayout(`${textNote}${upcoming.map(eventText).join("\n\n")}`),
    name: "Upcoming events",
  };
}

type ResendErrorBody = {
  message?: string;
};

async function readResendError(res: Response) {
  try {
    const body = (await res.json()) as ResendErrorBody;
    return body.message || JSON.stringify(body);
  } catch {
    return await res.text().catch(() => res.statusText);
  }
}

/** Send the preview to one address. Members are not included. */
export async function sendTestEmail(
  email: MemberEmail,
  to: string
): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("Missing RESEND_API_KEY.");
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      accept: "application/json",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      from: FROM,
      to: [to],
      subject: email.subject.replace(/[\r\n]+/g, " ").trim(),
      html: emailPreviewDocument(email.html),
      text: email.text.replaceAll("{{{contact.first_name|there}}}", "there"),
    }),
  });

  if (!res.ok) {
    throw new Error(
      `Resend send-email failed (${res.status}): ${await readResendError(res)}`
    );
  }

  await res.body?.cancel();
}

/** Send one broadcast to the registered-member segment. */
export async function sendMemberBroadcast(email: MemberEmail): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const segmentId = process.env.RESEND_SEGMENT_ID?.trim();
  if (!apiKey || !segmentId) {
    throw new Error("Missing RESEND_API_KEY or RESEND_SEGMENT_ID.");
  }

  const res = await fetch("https://api.resend.com/broadcasts", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      accept: "application/json",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      segment_id: segmentId,
      from: FROM,
      subject: email.subject.replace(/[\r\n]+/g, " ").trim(),
      html: email.html,
      text: email.text,
      name: email.name.replace(/[\r\n]+/g, " ").trim(),
      send: true,
    }),
  });

  if (!res.ok) {
    throw new Error(
      `Resend send-broadcast failed (${res.status}): ${await readResendError(res)}`
    );
  }

  await res.body?.cancel();
}
