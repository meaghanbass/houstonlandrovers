import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "hlr_admin";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

function adminPassword(): string {
  return process.env.HLR_ADMIN_PASSWORD?.trim() ?? "";
}

export function adminPasswordConfigured(): boolean {
  return adminPassword().length >= 8;
}

function sign(value: string): string {
  return createHmac("sha256", adminPassword()).update(value).digest("base64url");
}

function passwordsMatch(input: string, expected: string): boolean {
  const a = createHash("sha256").update(input).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

export function passwordMatches(input: string): boolean {
  const expected = adminPassword();
  if (!adminPasswordConfigured() || !input || input.length > 200) return false;
  return passwordsMatch(input, expected);
}

function createSessionToken(): string {
  const expiresAt = Date.now() + MAX_AGE_SECONDS * 1000;
  const payload = String(expiresAt);
  return `${payload}.${sign(payload)}`;
}

function sessionIsValid(token: string | undefined): boolean {
  if (!adminPasswordConfigured() || !token) return false;
  const dot = token.indexOf(".");
  if (dot <= 0) return false;
  const payload = token.slice(0, dot);
  const signature = token.slice(dot + 1);
  const expected = sign(payload);
  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (
    actualBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(actualBuffer, expectedBuffer)
  ) {
    return false;
  }
  const expiresAt = Number(payload);
  return Number.isFinite(expiresAt) && expiresAt > Date.now();
}

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const jar = await cookies();
  return sessionIsValid(jar.get(COOKIE_NAME)?.value);
}

export async function setAdminSession(): Promise<void> {
  const jar = await cookies();
  jar.set(COOKIE_NAME, createSessionToken(), cookieOptions(MAX_AGE_SECONDS));
}

export async function clearAdminSession(): Promise<void> {
  const jar = await cookies();
  jar.set(COOKIE_NAME, "", cookieOptions(0));
}
