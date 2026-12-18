import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { parseEventInput } from "@/lib/event-input";
import { createEvent, EventStoreError } from "@/lib/events-store";

const MAX_REQUEST_BYTES = 16_384;

function unauthorized() {
  return NextResponse.json({ error: "Sign in required." }, { status: 401 });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) return unauthorized();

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
    const event = await createEvent(parsed.value);
    return NextResponse.json({ event });
  } catch (error) {
    if (error instanceof EventStoreError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("[admin/events]", error);
    return NextResponse.json(
      { error: "Couldn't save that event." },
      { status: 500 }
    );
  }
}
