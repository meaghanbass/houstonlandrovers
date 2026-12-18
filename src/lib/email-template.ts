import { isHttpUrl } from "@/lib/event-input";

export type EmailEventDetails = {
  title: string;
  date: string;
  time?: string;
  location?: string;
  address?: string;
  mapLink?: string;
  description?: string;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function paragraphs(text: string): string {
  return text
    .trim()
    .split(/\n{2,}/)
    .filter(Boolean)
    .map(
      (block) =>
        `<p style="margin:0 0 16px;">${escapeHtml(block).replace(
          /\n/g,
          "<br>"
        )}</p>`
    )
    .join("");
}

function eventHtml(event: EmailEventDetails): string {
  const rows = [
    `<p style="margin:0 0 12px;font-size:20px;line-height:1.3;">${escapeHtml(
      event.title
    )}</p>`,
    `<p style="margin:0 0 4px;"><b>Date</b>: ${escapeHtml(event.date)}</p>`,
  ];

  if (event.time) {
    rows.push(
      `<p style="margin:0 0 4px;"><b>Time</b>: ${escapeHtml(event.time)}</p>`
    );
  }
  if (event.location) {
    rows.push(
      `<p style="margin:0 0 4px;"><b>Location</b>: ${escapeHtml(
        event.location
      )}</p>`
    );
  }
  if (event.address) {
    const address = escapeHtml(event.address);
    const linked =
      event.mapLink && isHttpUrl(event.mapLink)
        ? `<a href="${escapeHtml(
            event.mapLink
          )}" style="color:#616c62;">${address}</a>`
        : address;
    rows.push(`<p style="margin:0 0 4px;"><b>Address</b>: ${linked}</p>`);
  }

  return `<div style="margin:0 0 24px;padding:16px;border:1px solid #d4d4d4;">${rows.join(
    ""
  )}</div>`;
}

export function renderMemberEmailHtml({
  message,
  events,
  eventsUrl,
}: {
  message: string;
  events: EmailEventDetails[];
  eventsUrl: string;
}): string {
  const note = message.trim() ? paragraphs(message) : "";
  const cards = events.map(eventHtml).join("");
  const safeEventsUrl = escapeHtml(eventsUrl);

  return `<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#ebe5dc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ebe5dc;">
    <tr>
      <td align="center" style="padding:32px 16px;">
        <table role="presentation" width="100%" style="max-width:560px;">
          <tr>
            <img src="https://www.houstonlandrovers.com/logo-tests/v3-3.png" alt="Houston Land Rovers" style="padding: 0px; margin-bottom: 24px; max-width: 100%; width: 220px; aspect-ratio: 220 / 79; height: auto;">
          </tr>
          <tr>
            <img src="https://www.houstonlandrovers.com/lrheritageseriesiiistwagon198502.jpg" alt="" style="max-width: 100%; width: 100%; height: auto;">
          </tr>
          <tr>
            <td style="padding:8px 28px 28px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:16px;line-height:1.5;color:#171717;">
              <p style="margin:0 0 16px;">Hi {{{contact.first_name|there}}},</p>
              ${note}
              ${cards}
              <a href="${safeEventsUrl}/?utm_source=admin-resend&utm_medium=email" style="display:block;width:max-content;margin-left:auto;margin-right:auto;text-align:center;border-radius: 0px; padding: 12px 24px; background-color: #000000; color: #ffffff; text-decoration: none;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">VIEW UPCOMING EVENTS</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/** Same HTML members receive, with the greeting name filled in for display. */
export function emailPreviewDocument(html: string): string {
  return html.replaceAll("{{{contact.first_name|there}}}", "there");
}
