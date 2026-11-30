import type { Core } from "@strapi/strapi";

export async function seedContactDetails(strapi: Core.Strapi) {
  // Backfill existing draft and published components without replacing editor changes.
  await strapi.db.query("contact.details").updateMany({
    where: { directContactIntro: { $null: true } },
    data: { directContactIntro: "Speak directly with Drew, the artist." },
  });
}
