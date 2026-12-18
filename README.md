# Houston Land Rovers

## Local development

```bash
npm install
npm run dev
```

## Resend setup

Registrations, contact-form submissions, and event invitations are saved with
the server-side Resend API. Configure these environment variables locally and
in the deployment:

```bash
RESEND_API_KEY=re_...
RESEND_SEGMENT_ID=...
NOTIFY_EMAIL=you@example.com
NEXT_PUBLIC_SITE_URL=https://houstonlandrovers.com
```

`NOTIFY_EMAIL` receives a notification for every contact, membership, and
invite submission. Reply goes to the address entered on the form.

`RESEND_API_KEY` stays server-only. Membership registrations are subscribed,
and when `RESEND_SEGMENT_ID` is set they are added to that segment for
Broadcasts. The contact stores first name, last name, city, vehicle, and
Instagram. Each membership registration sends the `member-signup` event.
Contact-form submissions are saved as contacts, with the message stored in
the `contact_message` property.

An events-page invitation sends the `member-invite` event. The automation can
use `event.registrationUrl` for the registration link. Invitees are not added
to the segment.

The invite route includes a honeypot and a best-effort limit of three
invitations per IP per hour. Because application instances do not share
memory, also add a distributed rate-limit rule for `POST /api/invite` in the
deployment firewall before launch. A CAPTCHA such as Cloudflare Turnstile is
recommended if abuse becomes an issue.

## Admin

`/admin` is a private page for adding events and emailing registered members.
It is not linked from the public site. Set a password of at least 8 characters
locally and in the Vercel project:

```bash
HLR_ADMIN_PASSWORD=a-long-password-you-choose
```

Events added in admin are stored in a private Vercel Blob. In the Vercel
project, open Storage, create a Blob store, and connect it to this project.
That sets `BLOB_READ_WRITE_TOKEN`. Until that token exists, the live site keeps
showing the events in `src/data/events.ts` and the admin cannot save new ones.
Locally, without the token, saves go to `data/events.json`, which is gitignored.

"Email members" sends one Resend broadcast to `RESEND_SEGMENT_ID` — the people
who registered. Each send asks you to review it first. An event email includes
that event. "Email upcoming" puts every published upcoming event in one email.
A written email is just the subject and message you type. "Send test" delivers that same preview to one address you
type, and does not email the member list.

## Site resources

Land Rover media images: https://media.landrover.com/en/images
