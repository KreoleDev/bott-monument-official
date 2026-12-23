import { createHash, randomBytes } from "node:crypto";

// One-click review of private gallery requests from the admin notification email.
// The link opens a page; nothing changes until the owner presses a button on it,
// because email security scanners open every link in a message automatically.

export const REVIEW_LINK_DAYS = 14;
export const DECLINE_REASON_MAX = 1000;

export function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function isTokenShape(token: unknown): token is string {
  return typeof token === "string" && /^[\w-]{43}$/.test(token);
}

export function createReviewToken(now = Date.now()) {
  const token = randomBytes(32).toString("base64url");
  return {
    token,
    tokenHash: hashToken(token),
    expiresAt: new Date(now + REVIEW_LINK_DAYS * 24 * 60 * 60 * 1000),
  };
}

export function reviewUrl(cmsUrl: string, token: string) {
  return `${cmsUrl.replace(/\/$/, "")}/api/gallery-access/review?token=${encodeURIComponent(token)}`;
}

export function adminNotification(access: { name: string; email: string; documentId: string }, link: string) {
  const text = `A private gallery access request was submitted.\n\nName: ${access.name}\nEmail: ${access.email}\n\nApprove or decline it here (no login needed, link valid for ${REVIEW_LINK_DAYS} days):\n${link}\n\nEntry: ${access.documentId}`;
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;color:#1c1812;max-width:520px">
<p style="font-size:16px;margin:0 0 16px">A private gallery access request was submitted.</p>
<p style="margin:0 0 4px"><strong>Name:</strong> ${escapeHtml(access.name)}</p>
<p style="margin:0 0 20px"><strong>Email:</strong> ${escapeHtml(access.email)}</p>
<p style="margin:0 0 20px"><a href="${escapeHtml(link)}" style="display:inline-block;padding:12px 22px;border-radius:6px;background:#1c1812;color:#fff;text-decoration:none;font-weight:bold">Review request: approve or decline</a></p>
<p style="margin:0;color:#6b6359;font-size:13px">No login needed. The link works for ${REVIEW_LINK_DAYS} days. You can also review it in the Gallery Access collection in Strapi.</p>
</div>`;
  return { subject: `Gallery access request: ${access.name} - Bott Monument`, text, html };
}

export function declineEmail(name: string, locale: string, reason: string) {
  const pt = locale.toLowerCase().startsWith("pt");
  const reasonLine = reason
    ? pt ? `\n\nMotivo: ${reason}` : `\n\nReason: ${reason}`
    : "";
  const body = pt
    ? `Olá ${name},\n\nObrigado pelo seu interesse. Neste momento não podemos dar acesso à galeria privada.${reasonLine}\n\nBott Monument`
    : `Hello ${name},\n\nThank you for your interest. We are not able to give access to the private gallery at this time.${reasonLine}\n\nBott Monument`;
  return {
    subject: pt ? "Pedido de acesso à galeria privada - Bott Monument" : "Private gallery request - Bott Monument",
    text: body,
    html: `<p>${escapeHtml(body).replace(/\n/g, "<br>")}</p>`,
  };
}

export type ReviewPage =
  | { kind: "review"; token: string; name: string; email: string; requestedAt?: string | null }
  | { kind: "approved"; name: string; email: string; justNow: boolean }
  | { kind: "declined"; name: string; justNow: boolean; notified?: boolean }
  | { kind: "invalid" };

function formatDate(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Denver" });
}

function body(page: ReviewPage) {
  switch (page.kind) {
    case "review": {
      const token = escapeHtml(page.token);
      const requested = formatDate(page.requestedAt);
      return `<h1>Private gallery request</h1>
<dl>
  <dt>Name</dt><dd>${escapeHtml(page.name)}</dd>
  <dt>Email</dt><dd><a href="mailto:${escapeHtml(page.email)}">${escapeHtml(page.email)}</a></dd>
  ${requested ? `<dt>Requested</dt><dd>${escapeHtml(requested)}</dd>` : ""}
</dl>
<form method="post" action="review">
  <input type="hidden" name="token" value="${token}">
  <input type="hidden" name="decision" value="approve">
  <button class="approve" type="submit">Yes, approve</button>
  <p class="hint">They get an email with their private gallery link, valid for 7 days.</p>
</form>
<hr>
<form method="post" action="review">
  <input type="hidden" name="token" value="${token}">
  <input type="hidden" name="decision" value="decline">
  <label for="reason">Reason (optional)</label>
  <textarea id="reason" name="reason" maxlength="${DECLINE_REASON_MAX}" rows="3" placeholder="Only kept in Strapi unless you tick the box below"></textarea>
  <label class="check"><input type="checkbox" name="notify" value="yes"> Email the visitor that the request was declined, with the reason if given</label>
  <button class="decline" type="submit">No, decline</button>
</form>`;
    }
    case "approved":
      return `<h1>${page.justNow ? "Approved" : "Already approved"}</h1>
<p>${escapeHtml(page.name)} (${escapeHtml(page.email)}) has access to the private gallery.${page.justNow ? " Their gallery link is on its way by email." : ""}</p>`;
    case "declined":
      return `<h1>${page.justNow ? "Declined" : "Already declined"}</h1>
<p>The request from ${escapeHtml(page.name)} was declined.${page.justNow ? page.notified ? " They were emailed." : " Nothing was sent to them." : ""}</p>
<p class="hint">To give access later, turn on Access Active for this request in Strapi.</p>`;
    case "invalid":
      return `<h1>This link has expired or is not valid</h1>
<p>Review links work for ${REVIEW_LINK_DAYS} days. You can still approve or decline the request in the Gallery Access collection in Strapi.</p>`;
  }
}

export function renderReviewPage(page: ReviewPage) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Gallery request - Bott Monument</title>
<style>
  body { margin: 0; background: #f6f1e7; color: #1c1812; font: 16px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif; }
  main { max-width: 30rem; margin: 3rem auto; padding: 2rem; background: #fff; border-radius: 10px; box-shadow: 0 10px 40px rgba(28, 24, 18, 0.08); }
  @media (max-width: 34rem) { main { margin: 0; min-height: 100vh; border-radius: 0; box-sizing: border-box; } }
  .brand { margin: 0 0 1.5rem; font-size: 0.75rem; letter-spacing: 0.18em; text-transform: uppercase; color: #8a7a5c; }
  h1 { margin: 0 0 1rem; font-size: 1.5rem; font-weight: 600; }
  dl { display: grid; grid-template-columns: auto 1fr; gap: 0.35rem 1rem; margin: 0 0 1.75rem; }
  dt { color: #6b6359; } dd { margin: 0; overflow-wrap: anywhere; }
  a { color: inherit; }
  button { display: block; width: 100%; padding: 0.9rem 1rem; border: 0; border-radius: 8px; font: inherit; font-weight: 600; cursor: pointer; }
  .approve { background: #1f6b3a; color: #fff; }
  .decline { margin-top: 1rem; background: #fff; color: #9b2c2c; border: 1px solid #d9b3b3; }
  label { display: block; margin-bottom: 0.35rem; font-size: 0.9rem; color: #6b6359; }
  .check { display: flex; gap: 0.5rem; align-items: flex-start; margin-top: 0.75rem; color: #1c1812; }
  .check input { margin-top: 0.3rem; }
  textarea { box-sizing: border-box; width: 100%; padding: 0.6rem; border: 1px solid #d8d0c2; border-radius: 6px; font: inherit; resize: vertical; }
  hr { margin: 1.75rem 0; border: 0; border-top: 1px solid #ece5d8; }
  .hint { margin: 0.5rem 0 0; font-size: 0.85rem; color: #6b6359; }
</style>
</head>
<body><main><p class="brand">Bott Monument</p>${body(page)}</main></body>
</html>`;
}
