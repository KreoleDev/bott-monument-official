import { createHash, randomBytes } from "node:crypto";
import { adminNotification, createReviewToken, escapeHtml, reviewUrl } from "../../utils/review";

type AccessEvent = {
  result: { id: number; name: string; email: string; documentId: string; submissionLocale?: string };
  params?: { data?: Record<string, unknown> };
};

export default {
  async afterCreate(event: AccessEvent) {
    const access = event.result;
    const recipient = process.env.ADMIN_NOTIFICATION_TO || process.env.INQUIRY_NOTIFICATION_TO;
    const enabled =
      process.env.ADMIN_NOTIFICATIONS_ENABLED === "true" ||
      process.env.INQUIRY_NOTIFICATIONS_ENABLED === "true";
    if (!enabled || !recipient || !process.env.SMTP_HOST) {
      strapi.log.warn(
        `Gallery access request ${access.documentId}: admin notification skipped (enabled=${enabled}, recipientConfigured=${Boolean(recipient)}, smtpHostConfigured=${Boolean(process.env.SMTP_HOST)}).`,
      );
      return;
    }

    // Secret link so the owner can approve or decline from the email without logging in.
    const review = createReviewToken();
    await strapi.db.query("api::gallery-access.gallery-access").update({
      where: { id: access.id },
      data: { reviewTokenHash: review.tokenHash, reviewTokenExpiresAt: review.expiresAt },
    });
    const cmsUrl = String(strapi.config.get("server.url") || process.env.PUBLIC_URL || "http://localhost:1337");
    const message = adminNotification(access, reviewUrl(cmsUrl, review.token));
    try {
      await strapi.plugin("email").service("email").send({
        to: recipient,
        replyTo: access.email,
        subject: message.subject,
        text: message.text,
        html: message.html,
      });
      strapi.log.info(`Gallery access request ${access.documentId}: admin notification accepted by the email provider.`);
    } catch (error) {
      strapi.log.error(`Gallery access request ${access.documentId} was saved, but the admin notification failed: ${error instanceof Error ? error.message : "unknown error"}`);
    }
  },

  async afterUpdate(event: AccessEvent) {
    const access = event.result;
    const data = event.params?.data;
    const uid = "api::gallery-access.gallery-access";
    if (data?.accessActive === false) {
      await strapi.db.query(uid).update({
        where: { id: access.id },
        data: { accessTokenHash: null, accessTokenExpiresAt: null, accessNotificationSentAt: null },
      });
      strapi.log.info(`Gallery access ${access.documentId}: access disabled; approval link and sent marker cleared.`);
      return;
    }
    if (data?.accessActive !== true || !access.email) return;
    const stored = await strapi.db.query(uid).findOne({
      where: { id: access.id }, select: ["accessNotificationSentAt"],
    });
    if (stored?.accessNotificationSentAt) {
      strapi.log.info(`Gallery access ${access.documentId}: approval email skipped because it was already sent.`);
      return;
    }

    const token = randomBytes(32).toString("base64url");
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await strapi.db.query(uid).update({
      // Approving (from Strapi or the review link) also clears an earlier decline.
      where: { id: access.id },
      data: { accessTokenHash: tokenHash, accessTokenExpiresAt: expiresAt, declinedAt: null, declineReason: null },
    });
    const requestedLocale = access.submissionLocale || "en";
    const locale = requestedLocale.toLowerCase().startsWith("pt") ? requestedLocale : "en";
    const webUrl = process.env.WEB_URL?.replace(/\/$/, "") || "http://localhost:3000";
    const galleryUrl = `${webUrl}/${locale}/private-gallery?token=${encodeURIComponent(token)}`;
    const copy = locale === "en"
      ? { subject: "Private gallery access - Bott Monument", body: `Hello ${access.name},\n\nYour private gallery access is active. Open it using this link, which expires in 7 days.\n\n${galleryUrl}\n\nBott Monument` }
      : { subject: "Acesso à galeria privada - Bott Monument", body: `Olá ${access.name},\n\nO seu acesso à galeria privada está ativo. Abra-a através deste link, que expira em 7 dias.\n\n${galleryUrl}\n\nBott Monument` };
    try {
      await strapi.plugin("email").service("email").send({
        to: access.email, replyTo: process.env.EMAIL_REPLY_TO || process.env.EMAIL_FROM,
        subject: copy.subject, text: copy.body,
        html: `<p>${escapeHtml(copy.body).replace(/\n/g, "<br>")}</p><p><a href="${escapeHtml(galleryUrl)}">Open private gallery</a></p>`,
      });
      await strapi.db.query(uid).update({ where: { id: access.id }, data: { accessNotificationSentAt: new Date() } });
      strapi.log.info(`Gallery access ${access.documentId}: approval email accepted by the email provider.`);
    } catch (error) {
      strapi.log.error(`Approval email for gallery access ${access.documentId} failed: ${error instanceof Error ? error.message : "unknown error"}`);
    }
  },
};
