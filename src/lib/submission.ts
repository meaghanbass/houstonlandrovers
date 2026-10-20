export type SubmissionPayload = {
  email: string;
  source: "contact" | "registration";
  firstName?: string;
  lastName?: string;
  city?: string;
  vehicle?: string;
  instagram?: string;
  message?: string;
};

/** Save a contact or membership submission. Throws when the request fails. */
export async function saveSubmission(payload: SubmissionPayload) {
  let res: Response;

  try {
    res = await fetch("/api/subscribe", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    console.error("[subscribe] request error:", err);
    throw new Error("We couldn't send that. Please try again.");
  }

  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as {
      error?: string;
    } | null;
    console.error("[subscribe] request failed:", res.status, body?.error ?? "");
    throw new Error(
      res.status === 400 && body?.error
        ? body.error
        : "We couldn't send that. Please try again."
    );
  }
}
