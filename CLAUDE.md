# Tour Operations Portal — CLAUDE.md

## Project Overview

Internal tour operations portal for **It's all Greek to Me** tours.
Syncs bookings from Bokun.io and provides role-based views for Admins and Partner guides.

## Tech Stack

- **Framework**: Next.js 16 (App Router) + Payload CMS 3.81
- **Database**: SQLite (via `@payloadcms/db-sqlite`)
- **Styling**: Tailwind CSS + @tailwindcss/forms
- **Auth**: Payload built-in JWT auth (cookie: `payload-token`)
- **Bokun API**: HMAC-SHA1 authenticated REST (api.bokun.io)
- **Language**: TypeScript (ESM — always `import`, never `require`)

## User Roles & Access

| Role       | Payload /admin | Portal | CRUD | Own tours only |
|------------|---------------|--------|------|----------------|
| superadmin | ✅            | ❌     | ✅   | ❌             |
| admin      | ❌            | ✅     | ✅   | ❌             |
| partner    | ❌            | ✅     | ❌   | ✅             |

## Route Structure

```
/admin          → Payload CMS (superadmin only)
/login          → Portal login page
/portal/dashboard   → Stats overview
/portal/tours       → Tours list + filters
/portal/tours/[id]  → Tour detail + client list
/portal/calendar    → Monthly tour calendar
/portal/partners    → Admin only
/portal/vehicles    → Admin only
/portal/settings    → Admin only
```

## Collections

- `users` — Auth users with role field (`saveToJWT: true`)
- `tours` — Tour occurrences (date-specific), linked to Bokun activity
- `clients` — Individual booking entries per tour
- `vehicles` — Cars/vans/buses assignable to tours
- `media` — Uploaded images (existing)

## Globals

- `site-settings` — Site name, logo, contact info

## Bokun Sync

- Endpoint: `POST /api/bokun/sync` (protected by `x-sync-secret` header)
- Auth: HMAC-SHA1 — `crypto.createHmac('sha1', secretKey).update('{date}{accessKey}{METHOD}{path}').digest('base64')` (no separators)
- Date format for signature: `"yyyy-MM-dd HH:mm:ss"` in UTC
- Upsert Tours: composite key = `bokunActivityId + date`
- Upsert Clients: natural key = `bokunBookingRef`
- Initial key set to channel `itsallgreek2me.tours` — may expand to all channels

## Environment Variables

```
DATABASE_URL=file:./.db
PAYLOAD_SECRET=...
BOKUN_ACCESS_KEY=...
BOKUN_SECRET_KEY=...
BOKUN_SYNC_SECRET=...    # random string protecting /api/bokun/sync
```

## Dev Commands

```bash
npm run dev                      # Start dev server
npm run generate:types           # Regenerate payload-types.ts (run after schema changes)
npm run generate:importmap       # Regenerate admin import map (after admin UI changes)
npx payload migrate:create --name <name>   # Create migration
npx payload migrate              # Run pending migrations
npx tsc --noEmit                 # TypeScript check
```

## Critical Rules

1. **`saveToJWT: true`** on the `role` field — middleware reads role from cookie JWT
2. **`overrideAccess: false`** on every `payload.find()` in portal pages — omitting silently grants full access
3. **ESM** — use `import crypto from 'crypto'`, never `require`
4. **`admin.access`** in `buildConfig` takes `(user) => boolean`, not a standard Access type
5. After any collection schema change → run `npm run generate:types`
