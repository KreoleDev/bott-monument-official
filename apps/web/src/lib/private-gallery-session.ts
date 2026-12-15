// Remembers a visitor's private gallery access in an httpOnly cookie, so a reload or
// back/forward reopens the gallery without asking for the email again. Page scripts
// cannot read it; only the website's own API route does, and the CMS still checks the
// access on every request, so turning Access Active off in Strapi ends it.

export const PRIVATE_GALLERY_COOKIE = "bm_private_gallery";
export const PRIVATE_GALLERY_SESSION_SECONDS = 7 * 24 * 60 * 60;

export type GallerySession = { email: string; token?: string };

export function serializeGallerySession(session: GallerySession) {
  return JSON.stringify(session.token ? { email: session.email, token: session.token } : { email: session.email });
}

export function parseGallerySession(value: string | undefined): GallerySession | null {
  if (!value) return null;
  try {
    const parsed = JSON.parse(value) as { email?: unknown; token?: unknown };
    const email = typeof parsed.email === "string" ? parsed.email.trim() : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return null;
    if (parsed.token !== undefined && (typeof parsed.token !== "string" || !/^[\w-]{43}$/.test(parsed.token))) return null;
    return typeof parsed.token === "string" ? { email, token: parsed.token } : { email };
  } catch {
    return null;
  }
}
