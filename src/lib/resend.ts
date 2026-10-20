import type { SubmissionPayload } from "@/lib/submission";

const RESEND_API_BASE = "https://api.resend.com";
const MEMBER_SIGNUP_EVENT = "member-signup";
const MEMBER_INVITE_EVENT = "member-invite";
const NOTIFY_FROM = "Houston Land Rovers <notifications@houstonlandrovers.com>";

type ResendErrorBody = {
  message?: string;
  name?: string;
};

function resendApiKey() {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    throw new Error("Missing RESEND_API_KEY environment variable.");
  }

  return apiKey;
}

function resendHeaders(apiKey: string) {
  return {
    Authorization: `Bearer ${apiKey}`,
    accept: "application/json",
    "content-type": "application/json",
  };
}

async function readResendError(res: Response) {
  try {
    const body = (await res.json()) as ResendErrorBody;
    return body.message || JSON.stringify(body);
  } catch {
    return await res.text().catch(() => res.statusText);
  }
}

function contactAlreadyExists(status: number, message: string) {
  return status === 409 || /already exists/i.test(message);
}

async function ensureStringProperty(apiKey: string, key: string) {
  if (ensuredPropertyKeys.has(key)) return;

  const res = await fetch(`${RESEND_API_BASE}/contact-properties`, {
    method: "POST",
    headers: resendHeaders(apiKey),
    body: JSON.stringify({ key, type: "string" }),
  });

  if (res.ok) {
    ensuredPropertyKeys.add(key);
    return;
  }

  const message = await readResendError(res);
  if (contactAlreadyExists(res.status, message)) {
    ensuredPropertyKeys.add(key);
    return;
  }

  throw new Error(
    `Resend create-contact-property failed (${res.status}): ${message}`
  );
}

async function ensureStringProperties(apiKey: string, keys: readonly string[]) {
  await Promise.all(keys.map((key) => ensureStringProperty(apiKey, key)));
}

async function updateContactProperties(
  apiKey: string,
  email: string,
  properties: Record<string, string>
) {
  const res = await fetch(contactUrl(email), {
    method: "PATCH",
    headers: resendHeaders(apiKey),
    body: JSON.stringify({ properties }),
  });

  if (!res.ok) {
    throw new Error(
      `Resend update-contact failed (${res.status}): ${await readResendError(
        res
      )}`
    );
  }
}

function contactUrl(email: string) {
  return `${RESEND_API_BASE}/contacts/${encodeURIComponent(email)}`;
}

const REGISTRATION_PROPERTY_KEYS = ["city", "vehicle", "instagram"] as const;

const ensuredPropertyKeys = new Set<string>();

function registrationProperties(payload: SubmissionPayload) {
  const properties: Record<string, string> = {};
  if (payload.city?.trim()) properties.city = payload.city.trim();
  if (payload.vehicle?.trim()) properties.vehicle = payload.vehicle.trim();
  if (payload.instagram?.trim()) properties.instagram = payload.instagram.trim();
  return properties;
}

function registrationFields(payload: SubmissionPayload) {
  const fields: Record<string, unknown> = {
    unsubscribed: false,
    properties: registrationProperties(payload),
  };
  if (payload.firstName?.trim()) fields.first_name = payload.firstName.trim();
  if (payload.lastName?.trim()) fields.last_name = payload.lastName.trim();
  return fields;
}

async function addRegistrationToSegment(
  apiKey: string,
  email: string,
  segmentId: string
) {
  const res = await fetch(
    `${contactUrl(email)}/segments/${encodeURIComponent(segmentId)}`,
    {
      method: "POST",
      headers: resendHeaders(apiKey),
    }
  );

  if (res.ok) return;

  const message = await readResendError(res);
  if (contactAlreadyExists(res.status, message)) return;

  throw new Error(`Resend add-to-segment failed (${res.status}): ${message}`);
}

async function updateRegistrationContact(
  apiKey: string,
  email: string,
  payload: SubmissionPayload
) {
  const res = await fetch(contactUrl(email), {
    method: "PATCH",
    headers: resendHeaders(apiKey),
    body: JSON.stringify(registrationFields(payload)),
  });

  if (!res.ok) {
    throw new Error(
      `Resend update-contact failed (${res.status}): ${await readResendError(
        res
      )}`
    );
  }
}

/**
 * Create a subscribed member in one request. A repeat signup updates the
 * existing contact and segment membership in parallel.
 */
async function upsertRegistrationContact(
  apiKey: string,
  email: string,
  segmentId: string,
  payload: SubmissionPayload
) {
  await ensureStringProperties(apiKey, REGISTRATION_PROPERTY_KEYS);

  const body: Record<string, unknown> = {
    email,
    ...registrationFields(payload),
  };
  if (segmentId) body.segments = [{ id: segmentId }];

  const created = await fetch(`${RESEND_API_BASE}/contacts`, {
    method: "POST",
    headers: resendHeaders(apiKey),
    body: JSON.stringify(body),
  });

  if (created.ok) {
    await created.body?.cancel();
    return;
  }

  const createdMessage = await readResendError(created);
  if (!contactAlreadyExists(created.status, createdMessage)) {
    throw new Error(
      `Resend create-contact failed (${created.status}): ${createdMessage}`
    );
  }

  await Promise.all([
    updateRegistrationContact(apiKey, email, payload),
    segmentId
      ? addRegistrationToSegment(apiKey, email, segmentId)
      : Promise.resolve(),
  ]);
}

/**
 * Save a form submission as a Resend contact.
 *
 * Membership registrations are subscribed and added to RESEND_SEGMENT_ID when
 * that variable is set. Contact-form submissions store the message on the
 * contact.
 */
export async function upsertResendContact(payload: SubmissionPayload) {
  const apiKey = resendApiKey();
  const email = payload.email.trim().toLowerCase();

  if (payload.source === "registration") {
    await upsertRegistrationContact(
      apiKey,
      email,
      process.env.RESEND_SEGMENT_ID?.trim() ?? "",
      payload
    );
    return;
  }

  const contactMessage = payload.message?.trim() ?? "";
  if (contactMessage) {
    await ensureStringProperty(apiKey, "contact_message");
  }

  const existing = await fetch(contactUrl(email), {
    headers: resendHeaders(apiKey),
  });

  if (existing.ok) {
    await existing.body?.cancel();
    if (contactMessage) {
      await updateContactProperties(apiKey, email, {
        contact_message: contactMessage,
      });
    }
    return;
  }

  const existingMessage = await readResendError(existing);
  if (existing.status !== 404) {
    throw new Error(
      `Resend get-contact failed (${existing.status}): ${existingMessage}`
    );
  }

  const created = await fetch(`${RESEND_API_BASE}/contacts`, {
    method: "POST",
    headers: resendHeaders(apiKey),
    body: JSON.stringify({
      email,
      ...(contactMessage
        ? { properties: { contact_message: contactMessage } }
        : {}),
    }),
  });

  if (created.ok) return;

  const createdMessage = await readResendError(created);
  if (!contactAlreadyExists(created.status, createdMessage)) {
    throw new Error(
      `Resend create-contact failed (${created.status}): ${createdMessage}`
    );
  }

  if (contactMessage) {
    await updateContactProperties(apiKey, email, {
      contact_message: contactMessage,
    });
  }
}

function memberSignupPayload(payload: SubmissionPayload) {
  const eventPayload: Record<string, string> = {};
  if (payload.firstName?.trim())
    eventPayload.firstName = payload.firstName.trim();
  if (payload.lastName?.trim()) eventPayload.lastName = payload.lastName.trim();
  if (payload.city?.trim()) eventPayload.city = payload.city.trim();
  if (payload.vehicle?.trim()) eventPayload.vehicle = payload.vehicle.trim();
  if (payload.instagram?.trim())
    eventPayload.instagram = payload.instagram.trim();
  return eventPayload;
}

function notifyAddress() {
  const to = process.env.NOTIFY_EMAIL?.trim();
  if (!to) {
    throw new Error("Missing NOTIFY_EMAIL environment variable.");
  }
  return to;
}

function singleLine(value: string) {
  return value.replace(/[\r\n]+/g, " ").trim();
}

async function sendOwnerEmail({
  subject,
  text,
  replyTo,
}: {
  subject: string;
  text: string;
  replyTo?: string;
}) {
  const apiKey = resendApiKey();
  const body: Record<string, unknown> = {
    from: NOTIFY_FROM,
    to: [notifyAddress()],
    subject: singleLine(subject),
    text,
  };
  if (replyTo) body.reply_to = singleLine(replyTo);

  const res = await fetch(`${RESEND_API_BASE}/emails`, {
    method: "POST",
    headers: resendHeaders(apiKey),
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw new Error(
      `Resend send-email failed (${res.status}): ${await readResendError(res)}`
    );
  }

  await res.body?.cancel();
}

/** Email the site owner when a contact or membership form is submitted. */
export async function sendSubmissionNotification(payload: SubmissionPayload) {
  const email = payload.email.trim();

  if (payload.source === "registration") {
    const name = [payload.firstName, payload.lastName]
      .map((part) => part?.trim())
      .filter(Boolean)
      .join(" ");
    await sendOwnerEmail({
      subject: `New member: ${name || email}`,
      replyTo: email,
      text: [
        "A new member registered on Houston Land Rovers.",
        "",
        `Name: ${name || "—"}`,
        `Email: ${email}`,
        `City: ${payload.city?.trim() || "—"}`,
        `Vehicle: ${payload.vehicle?.trim() || "—"}`,
        `Instagram: ${payload.instagram?.trim() || "—"}`,
      ].join("\n"),
    });
    return;
  }

  await sendOwnerEmail({
    subject: `New contact message from ${email}`,
    replyTo: email,
    text: [
      "Someone sent a message from the Houston Land Rovers contact form.",
      "",
      `Email: ${email}`,
      "",
      payload.message?.trim() || "",
    ].join("\n"),
  });
}

/** Email the site owner when the events-page invite form is submitted. */
export async function sendInviteNotification(
  email: string,
  registrationUrl: string
) {
  const invitee = email.trim();
  await sendOwnerEmail({
    subject: `New invitation for ${invitee}`,
    replyTo: invitee,
    text: [
      "Someone requested an invitation from the events page.",
      "",
      `Invitee: ${invitee}`,
      `Registration link: ${registrationUrl}`,
    ].join("\n"),
  });
}

async function sendResendEvent(
  event: string,
  email: string,
  payload: Record<string, string>
) {
  const apiKey = resendApiKey();
  const res = await fetch(`${RESEND_API_BASE}/events/send`, {
    method: "POST",
    headers: resendHeaders(apiKey),
    body: JSON.stringify({
      event,
      email: email.trim().toLowerCase(),
      payload,
    }),
  });

  if (!res.ok) {
    throw new Error(
      `Resend send-event failed (${res.status}): ${await readResendError(res)}`
    );
  }

  await res.body?.cancel();
}

/** Fire the Resend automation trigger for a membership registration. */
export async function sendMemberSignupEvent(payload: SubmissionPayload) {
  await sendResendEvent(
    MEMBER_SIGNUP_EVENT,
    payload.email,
    memberSignupPayload(payload)
  );
}

/**
 * Fire the Resend automation trigger for an events-page invitation.
 * The invitee is not added to the broadcast segment.
 */
export async function sendMemberInviteEvent(
  email: string,
  registrationUrl: string
) {
  await sendResendEvent(MEMBER_INVITE_EVENT, email, { registrationUrl });
}

/** Save the submission, notify the owner, and send member-signup for registrations. */
export async function syncResendSubmission(payload: SubmissionPayload) {
  const tasks = [
    upsertResendContact(payload),
    sendSubmissionNotification(payload),
  ];
  if (payload.source === "registration") {
    tasks.push(sendMemberSignupEvent(payload));
  }
  await Promise.all(tasks);
}
