import { buildIcsContent, getIcsFilename } from "@/lib/ical";
import { getEvent } from "@/lib/events-store";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

export async function GET(_request: Request, { params }: RouteContext) {
  const { slug: requestedSlug } = await params;
  const slug = requestedSlug.replace(/\.ics$/i, "");
  const event = await getEvent(slug);

  if (event && !event.published) {
    return new Response("Event not found", { status: 404 });
  }

  if (!event) {
    return new Response("Event not found", { status: 404 });
  }

  const content = buildIcsContent(event);

  if (!content) {
    return new Response("Invalid event date", { status: 500 });
  }

  return new Response(content, {
    headers: {
      "Cache-Control": "public, max-age=60, s-maxage=60",
      "Content-Disposition": `attachment; filename="${getIcsFilename(event.title)}"`,
      "Content-Type": "text/calendar; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
