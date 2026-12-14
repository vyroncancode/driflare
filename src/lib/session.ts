import { cookies } from "next/headers";

const COOKIE = "driflare_sid";
const ONE_YEAR = 60 * 60 * 24 * 365;
const VISIT_COOKIE = "driflare_visit";
const VISIT_LENGTH = 60 * 30;

/**
 * Anonymous, account-less session. The id is random and carries no personal
 * data; it exists only so the productivity tools can remember your work.
 */
export async function getSessionId(): Promise<{ sessionId: string; isNew: boolean }> {
  const store = await cookies();
  const existing = store.get(COOKIE)?.value;
  if (existing) return { sessionId: existing, isNew: false };

  const sessionId = crypto.randomUUID();
  try {
    store.set(COOKIE, sessionId, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: ONE_YEAR,
    });
  } catch {
    // A read-only cookie store means the caller cannot set cookies; the
    // request will simply not be persisted for that session.
  }
  return { sessionId, isNew: true };
}

/** A rolling, anonymous 30-minute visit id, separate from the persistent visitor id. */
export async function getVisitId(): Promise<string> {
  const store = await cookies();
  const existing = store.get(VISIT_COOKIE)?.value;
  const visitId = existing || crypto.randomUUID();
  try {
    store.set(VISIT_COOKIE, visitId, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: VISIT_LENGTH,
    });
  } catch {
    // The visit can still be counted for this request if cookies are read-only.
  }
  return visitId;
}
