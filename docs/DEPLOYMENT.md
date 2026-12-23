# Deployment plan

Decision: **2026-09-22**. Production is one Railway project in the client's
account. Open work stays in [IMPLEMENTATION_PLAN.md](../IMPLEMENTATION_PLAN.md).

| Piece | Where |
| --- | --- |
| Next.js site (`apps/web`) | Railway service |
| Strapi (`apps/cms`) | Railway service |
| Database | Railway Postgres |
| Images and video | S3-compatible bucket, public read |
| Account and card | Client. Kreoletech is a workspace member |
| Plan | Railway Pro ($20/month, includes $20 of usage) |

A quiet month stays inside that credit. Strapi, Postgres and the always-on
Next.js server together are expected around $20–45/month. Set a spend limit on
the workspace. Visitor payments are not part of Railway. A later checkout, if
any, is a separate client account.

Do not import `handoff/`. That archive is pre-Page. Developer copies follow
[LOCAL_SQLITE_HANDOFF.md](LOCAL_SQLITE_HANDOFF.md).

## 1. Account

1. The client creates the Railway account with an email the client controls, including recovery.
2. Upgrade that workspace to Pro and add the client's card. Set a monthly spend limit.
3. Invite Kreoletech as a member. Kreoletech does not own the workspace and does not put the client's card on an agency account.
4. Create one project for this site.

A Kreoletech Railway account may hold a temporary preview. It is not production, and it is discarded once the client project is live.

## 2. Services

Create three services in the project. Set Node 22 on the two app services.
Railway supplies `PORT`. Do not copy a local `.env` into the dashboard.
Generate new production secrets.

### Postgres

Add the Railway Postgres service. The CMS reads `DATABASE_URL` from that
service over the private network, with `DATABASE_CLIENT=postgres` and
`DATABASE_SSL=false` for the internal URL. Do not point `DATABASE_HOST` at
`localhost`.

### Strapi

- Root directory: `apps/cms`
- Build: `npm ci && npm run build`
- Start: `npm start`

Variables:

| Variable | Value |
| --- | --- |
| `HOST` | `0.0.0.0` |
| `PUBLIC_URL` | Public HTTPS URL of this service. The approve/decline link in private-gallery request emails is built from it |
| `WEB_URL` | Public HTTPS URL of the Next.js service |
| `CORS_ORIGINS` | The public site origin only |
| `APP_KEYS` | Two new random keys, comma-separated |
| `API_TOKEN_SALT`, `ADMIN_JWT_SECRET`, `TRANSFER_TOKEN_SALT`, `JWT_SECRET`, `ENCRYPTION_KEY` | New random secrets |
| `DATABASE_CLIENT` | `postgres` |
| `DATABASE_URL` | Railway Postgres private URL |
| `DATABASE_SSL` | `false` on the private network |
| `GRAPHQL_LANDING_PAGE` | `false` |
| `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | Bucket credentials |
| `S3_ENDPOINT`, `S3_FORCE_PATH_STYLE` | Only for a non-AWS S3-compatible store |
| `MEDIA_PUBLIC_URL` | Public HTTPS origin of the bucket |
| `MEDIA_CSP_ORIGINS` | That same origin |
| `PREVIEW_SECRET`, `REVALIDATION_SECRET` | Shared with the Next.js service |

Leave `S3_BUCKET` empty only for a disposable preview. A Railway disk loses
uploads when the service is recreated. Production media is the bucket.

The private gallery photo field uses a separate, access-controlled file route.
When `RAILWAY_VOLUME_MOUNT_PATH` is available, its files are stored in the
`.private-gallery-uploads` subdirectory of that mounted volume. For the CMS
volume mounted at `/app/public`, the private files are stored at
`/app/public/.private-gallery-uploads`; the leading dot keeps Strapi's static
file server from exposing them. Existing photos outside the volume must be
copied into this directory or uploaded again.

Create the first admin user on the public `/admin` URL. Then create two API
tokens: `web-readonly` (read-only) and `web-inquiries` (custom, only
`api::inquiry.inquiry.create` and `api::gallery-access.gallery-access.create`).

### Next.js

- Root directory: `apps/web`
- Build: `npm ci && npm run build`
- Start: `npm start`

Variables, all server-only:

| Variable | Value |
| --- | --- |
| `STRAPI_URL` | Public HTTPS URL of Strapi |
| `STRAPI_API_TOKEN` | `web-readonly` |
| `STRAPI_INQUIRY_TOKEN` | `web-inquiries`, with Inquiry and Gallery Access create plus upload/media create permission for up to three images |
| `STRAPI_PREVIEW_TOKEN` | Optional second read-only token for drafts |
| `PREVIEW_SECRET`, `REVALIDATION_SECRET` | Same values as Strapi |
| `MEDIA_ORIGINS` | Public bucket origin |

No variable uses the `NEXT_PUBLIC_` prefix for the CMS URL or tokens.

### Domains

Attach the client's domain to the Next.js service and a CMS hostname, such as
`cms` on the same domain, to the Strapi service. Update `PUBLIC_URL`,
`WEB_URL`, `CORS_ORIGINS`, `STRAPI_URL` and `MEDIA_ORIGINS` to those final
HTTPS origins. In Strapi, set **Site Settings** site URL to the public site.
Name and logo stay in **Page → Home → Header**. Title, description and social
image stay in **Home → SEO**.

## 3. Content

1. Stop the source Strapi.
2. From `apps/cms`, export a private archive. Do not commit it. It may contain inquiries, so keep the file and its key outside Git:

```bash
npm run strapi -- export --file ./exports/bott-content
```

3. Back up the destination database before import. Import replaces destination data.
4. Import into the Railway Strapi. On a SQLite destination, copy `inquiries`, admin users and API token tables back from the pre-import backup, as described in the handoff guide. On Railway Postgres, restore those tables from the database backup instead.
5. Confirm Page `home`: draft and published, Header, Hero, eight middle blocks, Footer, collections, palettes, Site Settings, and that media URLs open from the bucket.

The committed `handoff/` archive stays unused.

## 4. Preview, refresh and mail

- Strapi preview opens `/api/preview?secret=…&path=/{locale}` or `/{locale}/news`.
- Webhook **Website content refresh**: `https://PUBLIC_SITE/api/revalidate`, header `x-revalidation-secret` equal to `REVALIDATION_SECRET`, events publish, unpublish, update and delete. Replace the local webhook URL. Do not copy the local secret.
- Public pages revalidate after 60 seconds. The webhook marks them stale. Draft preview is uncached.
- SMTP is required before launch, decided 2026-10-29. Use a sender on the client's domain. Until those credentials exist, admin email stays off. Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `EMAIL_FROM`, `EMAIL_REPLY_TO`, `ADMIN_NOTIFICATION_TO`, and `ADMIN_NOTIFICATIONS_ENABLED=true`. Existing `INQUIRY_NOTIFICATION_TO` and `INQUIRY_NOTIFICATIONS_ENABLED` values are accepted as a fallback. A failed send does not undo the saved request. Visitors do not get an automatic inquiry reply. Turning Gallery Access active sends the visitor the seven-day link. Each private-gallery request email has a "Review request" button that opens an approve/decline page on the CMS with no login, valid for 14 days. Opening the page changes nothing (email link scanners open links); the owner must press Yes or No. Approve does the same as turning Access Active on. Decline records the date and an optional reason, and emails the visitor only if the owner ticks that box.

## 5. Launch checks

- Web: `npm run lint`, `npm test`, `npm run typecheck`, `npm run build -- --webpack`.
- CMS: `npm test`, `npx tsc --noEmit`, `npx tsc -p src/admin/tsconfig.json --noEmit`, `npm run build`.
- On the live URLs: home in English, `/` language redirect, gallery images from the bucket, contact form stored as an Inquiry, preview banner and exit, publish then refresh, mobile layout, keyboard and reduced motion.
- Receive the studio notice for a real inquiry and for a private-gallery request, and the visitor approval message with the seven-day link.
- Open the review button in a private-gallery request email on a phone, approve one test request and decline another.
- Replace the sample phone, commission availability, copyright year and placeholder testimonials before launch.
- Re-test the Strapi 5.53 admin editor aliases when upgrading Strapi.

Provisioning the Railway project, the bucket, the domain and SMTP is still to do.
CI builds the code. It does not create these services.
