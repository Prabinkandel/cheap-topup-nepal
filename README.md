# Cheap TopUp Nepal

Cheap gaming top-ups and subscriptions in Nepal — game packages (Free Fire,
PUBG Mobile, Mobile Legends, Roblox and more) and subscription plans, with
player ID entry, cart, order preview before payment, order tracking, and
WhatsApp checkout. Payment options: eSewa, Khalti, FonePay and IME Pay
(payment details are shared on WhatsApp; no account numbers are stored here).

This is the source of the Cheap TopUp Nepal Muse Space (TypeScript:
React client in `client/`, server actions in `server/src/actions.ts`,
schema in `server/src/schema.ts`, Drizzle migrations in `drizzle/`).
Catalog and prices live in `client/src/catalog.ts` and `server/src/prices.ts`
and must be kept in sync. `DATA-PLAN.md` records where the catalog data came
from. The live preview runs inside Muse; this repository is the source
snapshot, not a deployed website.

## Image assets

The `.webp` images are stored in this repository as base64 text files
(`*.webp.b64`) because the upload path used for this snapshot only carries
UTF-8 text. After cloning, materialize the real images with:

```sh
node scripts/restore-assets.mjs
```

That decodes every `*.webp.b64` file back to its `.webp` path. The `.svg`
assets are plain text and need no step.

## Not included

The Space database (`app.db`, customer orders), `node_modules`, build output
and audit screenshots are intentionally not in this repository.
