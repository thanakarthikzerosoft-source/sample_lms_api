# Learnly — API + Admin

One Next.js project containing **everything server-side**: the PostgreSQL
database layer (Prisma 7), authentication API routes, email delivery, CORS,
business logic and the admin console (`/admin`).

The public website and student area live in the separate [`../ui`](../ui)
project and talk to this project **only over HTTP**.

- **Port:** `3001` (http://localhost:3001)
- **Stack:** Next.js 16.5, React 19.3, Prisma 7 (`@prisma/adapter-pg`), Zod 4,
  bcryptjs, Resend, Tailwind CSS 4

---

## 1. Quick start

Requirements: Node.js 20.9+ and PostgreSQL 16 (Docker Desktop, local install or
a hosted database).

```bash
cd api-admin
npm install            # also runs `prisma generate` (postinstall)
docker compose up -d postgres   # PostgreSQL 16 on host port 5433
npm run db:deploy      # applies the committed initial migration (26 tables)
npm run db:seed        # optional: demo accounts + the 11-course demo catalog
npm run dev            # http://localhost:3001
```

Without Docker, create a database/user yourself, put the connection string in
`.env` as `DATABASE_URL`, then run `npm run db:deploy`.

> Docker Compose publishes PostgreSQL on host port **5433** so it does not clash
> with other local PostgreSQL instances on 5432. Change the port in
> `docker-compose.yml` and `DATABASE_URL` in `.env` together if needed.

Verify:

```bash
curl http://localhost:3001/api/health
# { "status": "ok", "database": "connected" }
```

Then start the UI project (`cd ../ui && npm run dev`) on port 3000.

### Demo accounts (`npm run db:seed`)

| Role | Email | Password | Sign in at |
| --- | --- | --- | --- |
| Student | `student@learnly.test` | `student12345` | `http://localhost:3000/login` (UI) |
| Admin | `admin@learnly.test` | `admin12345` | `http://localhost:3001/login` (admin) |

Both accounts are pre-verified and have profile details filled in. The seed
(`prisma/seed.ts`, run with `tsx`) upserts by email, so re-running it resets
the demo profiles and passwords. **Local development only — change or remove
these accounts before deploying.**

The same seed also populates the demo catalog from `prisma/catalog-data.ts`:
5 categories, 3 instructors, 10 published courses and 1 draft course (38
sections, 82 lessons and their `LessonMaterial` rows). The seed is idempotent:
accounts are upserted by email, categories by slug, instructors by fixed id and
courses by slug. Re-seeding rebuilds each course's sections, lessons and
materials, which clears linked `LessonProgress` via cascade (enrollment rows
remain, so progress starts over). The draft course
(`design-portfolios-that-get-replies`) is excluded from every public endpoint
and returns `404` on its detail URL.

### First admin account (manual)

There is no public admin sign-up.

1. Register at `http://localhost:3000/register` (UI project) and verify the
   email — in development the link is printed in this terminal.
2. Promote the user:
   - `npm run db:studio` → `User` → set `role = ADMIN`, **or**
   - `UPDATE "User" SET role = 'ADMIN' WHERE email = 'you@example.com';`
3. Sign in at `http://localhost:3001/login`. The admin login sends
   `adminOnly: true`; non-admin accounts are rejected with `403`.

---

## 2. Environment (`api-admin/.env`)

Copy `.env.example` to `.env` and adjust.

| Variable | Required | Local value | Purpose |
| --- | --- | --- | --- |
| `DATABASE_URL` | yes | `postgresql://learnly:learnly@localhost:5433/learnly?schema=public` | PostgreSQL connection (Prisma CLI **and** runtime) |
| `UI_APP_URL` | yes | `http://localhost:3000` | UI origin used to build verify-email / reset-password links |
| `CORS_ORIGIN` | yes | `http://localhost:3000` | Comma-separated browser origins allowed to call the API with credentials |
| `COOKIE_DOMAIN` | no | empty | Set to `.example.com` in production so the session cookie is shared with the UI subdomain |
| `COOKIE_SAME_SITE` | no | `lax` | `lax` for same-site (subdomains/localhost) or `none` for cross-site (HTTPS only) |
| `RESEND_API_KEY` | prod | empty | Resend API key. In development, emails are logged to the terminal when empty |
| `EMAIL_FROM` | prod | placeholder | Verified sender, e.g. `Learnly <hello@example.com>` |

`DATABASE_URL` is read in two places:

- `prisma.config.ts` — Prisma CLI (`migrate`, `generate`, `studio`) via `dotenv/config`.
- `src/server/db.ts` — runtime `PrismaClient` with the `PrismaPg` adapter.

---

## 3. Project structure

```
api-admin/
├── prisma/
│   ├── schema.prisma              26 models / 13 enums (source of truth)
│   ├── seed.ts                    demo accounts + catalog (`npm run db:seed`)
│   ├── catalog-data.ts            seed content: 5 categories, 3 instructors, 11 courses
│   └── migrations/
│       ├── migration_lock.toml
│       └── 20261219000000_init/   initial SQL migration
├── prisma.config.ts               Prisma CLI config
├── docker-compose.yml             local PostgreSQL 16 (learnly/learnly/learnly, host port 5433)
├── src/
│   ├── app/
│   │   ├── layout.tsx             admin root layout
│   │   ├── page.tsx               / → redirect to /admin
│   │   ├── login/page.tsx         admin sign-in page
│   │   ├── admin/
│   │   │   ├── layout.tsx         admin shell (sidebar)
│   │   │   └── page.tsx           /admin dashboard (requireAdmin)
│   │   └── api/
│   │       ├── health/route.ts    GET  /api/health
│   │       ├── account/
│   │       │   ├── profile/route.ts   PATCH /api/account/profile
│   │       │   └── password/route.ts  POST  /api/account/password
│   │       ├── courses/
│   │       │   ├── route.ts               GET  /api/courses
│   │       │   └── [slug]/
│   │       │       ├── route.ts           GET  /api/courses/:slug
│   │       │       └── enroll/route.ts    POST /api/courses/:slug/enroll
│   │       ├── me/
│   │       │   └── courses/route.ts       GET  /api/me/courses
│   │       └── auth/
│   │           ├── register/route.ts         POST /api/auth/register
│   │           ├── login/route.ts            POST /api/auth/login
│   │           ├── logout/route.ts           POST /api/auth/logout
│   │           ├── me/route.ts               GET  /api/auth/me
│   │           ├── verify-email/route.ts     POST /api/auth/verify-email
│   │           ├── forgot-password/route.ts  POST /api/auth/forgot-password
│   │           └── reset-password/route.ts   POST /api/auth/reset-password
│   ├── components/admin/          AdminLoginForm (future admin tables/forms)
│   ├── lib/validations/
│   │   ├── auth.ts                Zod schemas (register, login, email, reset)
│   │   ├── account.ts             Zod schemas (profile update, password change)
│   │   └── catalog.ts             Zod schemas (catalog filters + pagination)
│   ├── server/
│   │   ├── db.ts                  PrismaClient singleton
│   │   ├── catalog/courses.ts     published course list/detail queries + DTOs
│   │   ├── learning/enrollments.ts free enrollment, reactivation, My Learning
│   │   ├── email/index.ts         Resend emails (verification, reset)
│   │   └── auth/
│   │       ├── session.ts         opaque tokens, SHA-256 hashing, cookie options, getCurrentUser
│   │       ├── account.ts         safe user select + serializer for the UI
│   │       └── guards.ts          requireUser / requireAdmin (redirect to /login)
│   ├── generated/prisma/          generated client — do not edit
│   └── proxy.ts                   CORS for /api/* (allowlist from CORS_ORIGIN)
├── .env / .env.example
└── package.json
```

---

## 4. API reference

All endpoints are under `/api` and accept/return JSON. The session cookie is
`lms_session` (`httpOnly`, `SameSite=Lax` or `None`, `Secure` in production,
14-day expiry).

| Method | Endpoint | Body | Success | Notes |
| --- | --- | --- | --- | --- |
| `GET` | `/api/health` | — | `200 { status, database }` | `503` if the DB is unreachable |
| `POST` | `/api/auth/register` | `{ name, email, password }` | `201 { message }` | Creates user + verification token, sends email. `409` if email exists |
| `POST` | `/api/auth/login` | `{ email, password, adminOnly? }` | `200 { message }` + `Set-Cookie` | `401` bad credentials / inactive; `403` unverified (resends link) or non-admin when `adminOnly: true` |
| `POST` | `/api/auth/logout` | — | `200 { message }` | Deletes session row + clears cookie |
| `GET` | `/api/auth/me` | — | `200 { user }` | `401 { user: null }` when not signed in. Used by the UI server components. `user` includes `headline`, `bio`, `emailVerified`, `createdAt` |
| `PATCH` | `/api/account/profile` | `{ name, headline?, bio?, avatarUrl? }` | `200 { message, user }` | Signed-in user only. Empty `headline`/`bio`/`avatarUrl` clears the field. `avatarUrl` must be a valid URL or `""`. `401` if not signed in |
| `POST` | `/api/account/password` | `{ currentPassword, newPassword }` | `200 { message }` | Signed-in user only. `400` wrong current password / same password / too short. Keeps current session, revokes other sessions + reset tokens |
| `POST` | `/api/auth/verify-email` | `{ token }` | `200 { message }` | Marks email verified |
| `POST` | `/api/auth/forgot-password` | `{ email }` | `200 { message }` | Always generic; sends reset link if account exists |
| `POST` | `/api/auth/reset-password` | `{ token, password }` | `200 { message }` | Updates password + revokes sessions |
| `GET` | `/api/courses` | query filters (see below) | `200 { courses, pagination, categories }` | Public, published courses only. `400 { error }` on invalid filters, `500` on DB failure |
| `GET` | `/api/courses/:slug` | — | `200 { course }` | Public, published only. Unknown slug and drafts both return `404 { error: "Course not found." }`. Includes sections → lessons with material metadata, but never lesson content URLs |
| `POST` | `/api/courses/:slug/enroll` | — | `201 { alreadyEnrolled: false, enrollment }` or `200 { alreadyEnrolled: true, enrollment }` | Signed-in user only. Free courses only (`priceCents === 0`); paid → `400`, unknown/draft → `404`, signed out → `401`. Existing active/completed enrollment returns `200`; a cancelled enrollment is reactivated (status `ACTIVE`, source `FREE`, fresh `enrolledAt`, progress kept) |
| `GET` | `/api/me/courses` | — | `200 { active, completed }` | Signed-in user only (`401` otherwise). Each item: `enrollmentId, status, source, enrolledAt, lastAccessedAt, completedAt, course` (card DTO), `completedLessons, lessonCount, progressPercent`. Sorted by last activity, newest first |

#### Catalog query parameters (`GET /api/courses`)

Empty values (`?q=&level=`) are treated as omitted. Any invalid value returns
`400 { error }`.

| Param | Accepted values | Default |
| --- | --- | --- |
| `q` | Free text, up to 80 chars. Case-insensitive match on course title, subtitle, description, category name and instructor name | — |
| `category` | Category slug, e.g. `design`, `creative-practice` (`^[a-z0-9]+(?:-[a-z0-9]+)*$`) | — |
| `level` | `BEGINNER`, `INTERMEDIATE`, `ADVANCED`, `ALL_LEVELS` | — |
| `type` | `SELF_PACED`, `INSTRUCTOR_LED`, `LIVE` | — |
| `duration` | `under-2h` (under 120 min), `2-4h` (120–240 min), `over-4h` (over 240 min) | — |
| `price` | `free` (0), `under-25` ($0.01–$24.99), `25-50` ($25–$50), `over-50` (over $50) | — |
| `page` | Integer ≥ 1 (max 100000) | `1` |
| `pageSize` | Integer 1–24 | `9` |

The response is `{ courses, pagination: { page, pageSize, total, totalPages },
categories }`. Courses are ordered by `publishedAt` descending, then title;
`totalPages` is at least `1`. `categories` lists only categories that have at
least one published course, each with a `courseCount`, ordered by name. A page
past the end returns `200` with `courses: []` and the real `total`.

Course DTOs (card + detail) never expose draft courses, lesson content URLs or
internal database fields.

### CORS and credentials

`src/proxy.ts` matches `/api/:path*`:

- `OPTIONS` preflight → `204` with `Access-Control-Allow-Methods`,
  `Access-Control-Allow-Headers: Content-Type, Authorization`,
  `Access-Control-Max-Age: 86400`, `Vary: Origin`.
- Only when the request `Origin` is listed in `CORS_ORIGIN`:
  `Access-Control-Allow-Origin: <origin>` and
  `Access-Control-Allow-Credentials: true`.
- Unknown origins get no CORS headers, so browsers block them.

### Sessions across the two projects

- **Local:** `http://localhost:3000` (UI) and `http://localhost:3001` (API)
  are the same site, so the `SameSite=Lax` cookie is stored for `localhost`
  and sent to both ports.
- **Production:** deploy on subdomains of one domain (`app.example.com` for UI,
  `api.example.com` for API), set `COOKIE_DOMAIN=.example.com`, and set
  `CORS_ORIGIN=https://app.example.com`, `UI_APP_URL=https://app.example.com`.
  The UI server can then receive the cookie and forward it to
  `GET /api/auth/me`.
- If the two must be on different sites, set `COOKIE_SAME_SITE=none` (HTTPS
  required).

---

## 5. Database workflow

Migrations in `prisma/migrations/` are the source of truth and must be
committed.

| Command | Purpose |
| --- | --- |
| `npm run db:deploy` | Apply pending migrations (first setup, demo, production) |
| `npm run db:migrate -- --name <name>` | Create + apply a new migration from a schema change (development) |
| `npm run db:generate` | Regenerate the Prisma client |
| `npm run db:status` | Show applied / pending migrations |
| `npm run db:seed` | Seed/reset the demo accounts and the demo catalog (`prisma/seed.ts` + `prisma/catalog-data.ts` via `tsx`) |
| `npm run db:reset` | Drop, recreate and re-apply migrations (local only, destroys data) |
| `npm run db:studio` | Open Prisma Studio |

To add a feature: edit `prisma/schema.prisma` → `npm run db:migrate -- --name ...`
→ review SQL → add Zod schema in `src/lib/validations/` → service in
`src/server/` → thin route handler in `src/app/api/` → admin page in
`src/app/admin/` guarded by `requireAdmin()`.

See [`../docs/database.md`](../docs/database.md) for the schema map and
[`../docs/architecture.md`](../docs/architecture.md) for layer rules.

---

## 6. Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Development server on port 3001 |
| `npm run build` | Production build |
| `npm start` | Start production build on port 3001 |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run postinstall` | `prisma generate` (runs automatically on `npm install`) |

### Deployment checklist

1. Provision PostgreSQL 16 and set `DATABASE_URL` in the host's secret manager.
2. Set `UI_APP_URL`, `CORS_ORIGIN`, `COOKIE_DOMAIN`, `COOKIE_SAME_SITE`,
   `RESEND_API_KEY`, `EMAIL_FROM`.
3. Run `npm run db:deploy` before starting the new deployment.
4. Build and start with `npm run build` / `npm start` (or `next start -p <port>`
   when the platform injects `PORT`; the scripts hard-code 3001).

### Known follow-ups (not implemented yet)

- Rate limiting on auth endpoints.
- Idempotent verify-email handling under React StrictMode.
- Registration rollback/cleanup if the verification email fails to send.
- Paid enrollment / checkout (payments) — paid courses currently return `400`
  and show "coming soon" in the UI.
- Lesson player and content delivery (`GET` lesson content, progress writes,
  course completion) — cards and "Continue" links currently open the course
  detail page.
- Admin CRUD screens for catalog content (courses exist in the DB and seed,
  but are not yet manageable from `/admin`).
- Security headers (CSP, HSTS, etc.) and automated tests.
