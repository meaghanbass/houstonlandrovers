import { NextResponse } from "next/server";
import {
  adminPasswordConfigured,
  passwordMatches,
  setAdminSession,
} from "@/lib/admin-auth";

const MAX_REQUEST_BYTES = 2_048;
const RATE_LIMIT = 8;
const RATE_WINDOW_MS = 15 * 60 * 1_000;

type AttemptWindow = {
  count: number;
  resetsAt: number;
};

const loginAttempts = new Map<string, AttemptWindow>();

function clientIp(request: Request) {
  return (
    request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

function retryAfterSeconds(ip: string): number | null {
  const now = Date.now();
  const current = loginAttempts.get(ip);

  if (!current || current.resetsAt <= now) {
    loginAttempts.set(ip, { count: 1, resetsAt: now + RATE_WINDOW_MS });
    return null;
  }

  if (current.count >= RATE_LIMIT) {
    return Math.max(1, Math.ceil((current.resetsAt - now) / 1_000));
  }

  current.count += 1;
  return null;
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > MAX_REQUEST_BYTES) {
    return NextResponse.json({ error: "Request is too large." }, { status: 413 });
  }

  if (!adminPasswordConfigured()) {
    return NextResponse.json(
      { error: "Admin access isn't configured yet." },
      { status: 503 }
    );
  }

  const retryAfter = retryAfterSeconds(clientIp(request));
  if (retryAfter !== null) {
    return NextResponse.json(
      { error: "Too many attempts. Try again later." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } }
    );
  }

  let body: { password?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const password = typeof body.password === "string" ? body.password : "";
  if (!passwordMatches(password)) {
    return NextResponse.json(
      { error: "That password is incorrect." },
      { status: 401 }
    );
  }

  await setAdminSession();
  return NextResponse.json({ ok: true });
}
