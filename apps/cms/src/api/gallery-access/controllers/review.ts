import {
  DECLINE_REASON_MAX,
  declineEmail,
  hashToken,
  isTokenShape,
  renderReviewPage,
  type ReviewPage,
} from "../utils/review";

const uid = "api::gallery-access.gallery-access";

type ReviewContext = {
  query: Record<string, unknown>;
  request: { body?: unknown };
  status?: number;
  type?: string;
  body?: unknown;
  set: (name: string, value: string) => void;
};

type AccessRow = {
  id: number;
  documentId: string;
  name: string;
  email: string;
  submissionLocale?: string | null;
  accessActive?: boolean | null;
  declinedAt?: string | null;
  reviewTokenExpiresAt?: string | null;
  createdAt?: string | null;
};

function respond(ctx: ReviewContext, page: ReviewPage, status = 200) {
  ctx.status = status;
  ctx.type = "html";
  ctx.set("Cache-Control", "no-store");
  ctx.set("Referrer-Policy", "no-referrer");
  ctx.set("X-Robots-Tag", "noindex, nofollow");
  ctx.body = renderReviewPage(page);
}

async function findByToken(token: unknown): Promise<AccessRow | null> {
  if (!isTokenShape(token)) return null;
  const access = (await strapi.db.query(uid).findOne({
    where: { reviewTokenHash: hashToken(token) },
    select: ["id", "documentId", "name", "email", "submissionLocale", "accessActive", "declinedAt", "reviewTokenExpiresAt", "createdAt"],
  })) as AccessRow | null;
  if (!access) return null;
  const expires = access.reviewTokenExpiresAt ? new Date(access.reviewTokenExpiresAt).getTime() : 0;
  return expires > Date.now() ? access : null;
}

// What the link shows once a decision exists, whether made here or in Strapi.
function settledPage(access: AccessRow): ReviewPage | null {
  if (access.accessActive) return { kind: "approved", name: access.name, email: access.email, justNow: false };
  if (access.declinedAt) return { kind: "declined", name: access.name, justNow: false };
  return null;
}

export default {
  // Opening the link only shows the request: email scanners that prefetch links change nothing.
  async show(ctx: ReviewContext) {
    const token = ctx.query.token;
    const access = await findByToken(token);
    if (!access) return respond(ctx, { kind: "invalid" }, 404);
    const settled = settledPage(access);
    if (settled) return respond(ctx, settled);
    respond(ctx, {
      kind: "review",
      token: token as string,
      name: access.name,
      email: access.email,
      requestedAt: access.createdAt,
    });
  },

  async decide(ctx: ReviewContext) {
    const form = (ctx.request.body ?? {}) as Record<string, unknown>;
    const access = await findByToken(form.token);
    if (!access) return respond(ctx, { kind: "invalid" }, 404);
    const settled = settledPage(access);
    if (settled) return respond(ctx, settled);

    if (form.decision === "approve") {
      // Same path as turning on Access Active in Strapi, so the lifecycle sends the gallery link.
      await strapi.documents(uid).update({
        documentId: access.documentId,
        data: { accessActive: true } as never,
      });
      strapi.log.info(`Gallery access ${access.documentId}: approved from the email review link.`);
      return respond(ctx, { kind: "approved", name: access.name, email: access.email, justNow: true });
    }

    if (form.decision === "decline") {
      const reason = typeof form.reason === "string" ? form.reason.trim().slice(0, DECLINE_REASON_MAX) : "";
      await strapi.db.query(uid).update({
        where: { id: access.id },
        data: { declinedAt: new Date(), declineReason: reason || null },
      });
      strapi.log.info(`Gallery access ${access.documentId}: declined from the email review link.`);

      let notified = false;
      if (form.notify === "yes") {
        const message = declineEmail(access.name, access.submissionLocale || "en", reason);
        try {
          await strapi.plugin("email").service("email").send({
            to: access.email,
            replyTo: process.env.EMAIL_REPLY_TO || process.env.EMAIL_FROM,
            ...message,
          });
          notified = true;
          strapi.log.info(`Gallery access ${access.documentId}: decline email accepted by the email provider.`);
        } catch (error) {
          strapi.log.error(`Decline email for gallery access ${access.documentId} failed: ${error instanceof Error ? error.message : "unknown error"}`);
        }
      }
      return respond(ctx, { kind: "declined", name: access.name, justNow: true, notified });
    }

    respond(ctx, { kind: "invalid" }, 400);
  },
};
