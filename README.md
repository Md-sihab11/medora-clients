# medora.

Frontend for the **Medora** telehealth platform — find verified specialists, inspect real consultation slots, book in-person or video consultations, pay with Stripe and keep every prescription in one organised record.

Built with **Next.js 16 (App Router + Cache Components)**, **Tailwind v4**, **shadcn/ui (Base UI)**, **TanStack Query**, **React Hook Form + Zod**, **next-themes** and **Sonner**.

---

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
```

Production build:

```bash
npm run build
npm start
```

Type checking and linting:

```bash
npx tsc --noEmit
npm run lint
```

## Environment

`.env` holds **client-safe** values only — no database, JWT or payment secrets ever live in this repo:

```bash
# Server-side only: target of the /api/:path* rewrite (never NEXT_PUBLIC)
API_URL=https://medora-server-b7vc.onrender.com

# Public browser key for direct avatar uploads
NEXT_PUBLIC_IMGBB_API_KEY=
```

> `API_URL` is read by `next.config.ts` at boot. Change it and restart the dev server — rewrites are not hot-reloaded.

## Architecture

```
Browser ── same-origin /api/* ──▶ Next.js rewrite (next.config.ts)
                                        │
                                        ▼
                                  API_URL (Express + MongoDB)
```

- The browser **never** talks to the backend origin directly, so the JWT session cookie stays first-party and there is zero CORS setup.
- All API responses use one envelope: `{ success, message, data?, meta? }` — unwrapped by `src/lib/api.ts` (`apiFetch` / `apiList`).
- Auth is an **HttpOnly cookie**; the session is read once per load by `AuthProvider` (`src/providers/auth-provider.tsx`) and shared through `useAuth()`.

### Data fetching conventions

| Surface | Strategy |
|---|---|
| Public pages (`/`, `/doctors`, `/departments`, …) | Server Components + `serverGet`, streaming inside `<Suspense>` |
| Session pages (dashboards, profile) | Client Components + TanStack Query hooks in `src/lib/hooks/` |
| Mutations | `useMutation` → invalidate the feature's query key → Sonner toast |

Cache Components requires anything that reads `usePathname`, cookies or `searchParams` at render time to sit inside a `<Suspense>` boundary — the root, public and dashboard layouts all provide one.

## Structure

```
src/
├─ app/
│  ├─ (public)/          home, doctors, departments, clinics, about, how-it-works, contact, ai-assistant
│  ├─ (auth)/            login, register (split brand panel layout)
│  ├─ dashboard/         patient / operator (doctor) / admin areas behind a role guard
│  ├─ payment/           Stripe redirect targets: success | cancel | fail
│  └─ profile/           profile settings + specialist application
├─ components/
│  ├─ home/  doctors/  contact/  payment/  profile/  ai-assistant/
│  ├─ dashboard/         shell, stat card, status badge, confirm dialog
│  ├─ layout/            header, footer, theme toggle
│  ├─ shared/            section heading, page header, empty state
│  └─ ui/                shadcn/Base UI primitives
├─ lib/
│  ├─ api.ts             envelope unwrappers + ApiError
│  ├─ server-api.ts      failure-tolerant fetch for Server Components
│  ├─ hooks/             one React Query module per feature
│  ├─ types.ts           shared domain types mirroring the API
│  └─ dashboard-nav.ts   role → navigation map
└─ providers/            theme, auth, query client, toaster
```

## Design system

- **Brand:** `medora.` wordmark, deep teal `#07574d` chrome, teal primary token.
- **Theme:** light/dark via `next-themes`, persisted; all colours use semantic tokens (`bg-card`, `text-muted-foreground`, `--brand-tint`, …) so nothing breaks in dark mode.
- **Statuses:** one source of truth — `StatusBadge` + `STATUS_MAP` in `src/components/dashboard/status-badge.tsx`.
  - Appointments `BOOKED | COMPLETED | CANCELLED`
  - Payments `NOT_INTEGRATED | PENDING | PAID | FAILED`
  - Verification `PENDING_REVIEW | APPROVED | REJECTED`
  - Tickets `OPEN | IN_PROGRESS | RESOLVED | CLOSED`
- **Feedback:** Sonner toasts only. `window.alert/confirm/prompt` are never used — confirmations go through `ConfirmDialog`.

## Backend API

The Express/MongoDB server lives in a separate repository (`Medora-Server`). Its `docs/API_REFERENCE.md` is the source of truth for every endpoint this client calls. Endpoints used here include:

```
POST /api/auth/register | /api/auth/login | /api/auth/logout     GET /api/auth/me
GET/PATCH /api/users/me
GET /api/departments · POST/PATCH (admin)      GET /api/clinics · POST/PATCH (admin)
GET /api/doctors · POST /api/doctors/apply · GET /api/doctors/me
GET /api/admin/doctors/pending · PATCH /api/admin/doctors/:id/review
GET /api/availability · POST/PATCH/DELETE · GET /api/availability/me
POST /api/appointments · GET /api/appointments/me · PATCH /api/appointments/:id/status
POST /api/payments/checkout · GET /api/payments/appointment/:id
GET /api/admin/payments
POST /api/prescriptions · GET /api/prescriptions/me
POST /api/reviews · GET /api/reviews/doctor/:id
POST /api/ai/triage · POST /api/ai/match-doctors
POST/GET /api/support/tickets · GET/PATCH /api/admin/support/tickets
GET /api/admin/users · PATCH /api/admin/users/:id/status
GET /api/admin/appointments · GET /api/analytics/operator
```

### Known backend gaps

These are tracked in the backend repo; the UI degrades gracefully until they land:

| Gap | Current UI behaviour |
|---|---|
| `GET /api/doctors/:id` | Doctor profiles are found from the public list (first 50 results) until a detail endpoint is added |
| Patient details in `GET /api/appointments/me` | Backend now returns a nested `patient` object with name and avatar; dashboard screens still need to consume it |
| `/api/analytics/operator` is admin-only | Non-admins see an "admin only" notice |
| Google OAuth | Button shows a "coming soon" toast |
| No `GET /api/payments/me` | Patient history derived from appointments |

## Payments

Checkout is **Stripe**: `POST /api/payments/checkout` returns a hosted URL, and payment state is confirmed by the **signed webhook**, never by the redirect page. Success/cancel/fail screens at `/payment/*` only explain what happened.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Development server with Turbopack |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | Type check |
