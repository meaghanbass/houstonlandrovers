import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { parseEventInput } from "@/lib/event-input";
import { deleteEvent, EventStoreError, updateEvent } from "@/lib/events-store";

const MAX_REQUEST_BYTES = 16_384;

type RouteContext = {
  params: Promise<{ slug: string }>;
};

function unauthorized() {
  return NextResponse.json({ error: "Sign in required." }, { status: 401 });
}

function invalidSlug() {
  return NextResponse.json({ error: "Event not found." }, { status: 404 });
}

function storeError(error: unknown, fallback: string) {
  if (error instanceof EventStoreError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  console.error("[admin/events]", error);
  return NextResponse.json({ error: fallback }, { status: 500 });
}

export async function PATCH(request: Request, { params }: RouteContext) {
  if (!(await isAdminAuthenticated())) return unauthorized();

  const { slug } = await params;
  if (!/^[a-z0-9-]+$/.test(slug)) return invalidSlug();

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > MAX_REQUEST_BYTES) {
    return NextResponse.json({ error: "Request is too large." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = parseEventInput(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const event = await updateEvent(slug, parsed.value);
    return NextResponse.json({ event });
  } catch (error) {
    return storeError(error, "Couldn't save that event.");
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  if (!(await isAdminAuthenticated())) return unauthorized();

  const { slug } = await params;
  if (!/^[a-z0-9-]+$/.test(slug)) return invalidSlug();

  try {
    await deleteEvent(slug);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return storeError(error, "Couldn't delete that event.");
  }
}
