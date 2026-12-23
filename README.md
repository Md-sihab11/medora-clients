# Medora

Next.js frontend for **Medora**, a role-based specialist care booking platform. Patients can discover specialists, inspect real availability, book appointments, pay with Stripe, view prescriptions and save preferred doctors. Doctors manage their slots and consultation queue. Admins manage users, doctor verification, catalogue, payments and support.

**Live application:** https://medora-client-one.vercel.app  
**Backend API:** https://medora-server-b7vc.onrender.com

## Demo credentials

| Role | Email | Password | Provisioning |
|---|---|---|---|
| Admin | `admin@caresync.com` | `Admin@1234` | Backend Admin seed using `ADMIN_*` |
| Doctor / Operator | `demo.arif.cardiology@medora.test` | `Demo@1234` | Backend `npm run demo:seed` |
| Patient | `demo.patient@medora.test` | `Demo@1234` | Backend `npm run demo:patient` |

These are assignment/demo credentials. They work only after their accounts have been created in the MongoDB database used by the live backend. Seed scripts do not overwrite an existing Admin or Patient password. Do not use them as production credentials.

## Main features

### Public pages
- Animated hero and specialist/city search.
- Backend-driven featured doctors, departments, reviews and trust metrics.
- Doctor directory with search, clinic/city, department, fee and experience filters.
- Doctor profile, qualifications, clinic details and live appointment availability.
- About, How It Works, contact enquiries, clinic phones/map and AI Health Assistant.
- Light/dark theme with persistent preference.

### Patient dashboard
- Upcoming/completed/cancelled appointments and payment state.
- Stripe checkout and downloadable paid PDF receipts.
- Prescription history.
- Save/remove specialists and manage the wishlist.
- Authenticated support tickets.

### Doctor / Operator dashboard
- Create/edit/delete future slots with consultation fee and In-Person/Online mode.
- Patient queue, attendance, In Progress/Completed/Cancelled progress.
- Previous completed Medora visit reasons and consultation notes.
- Consultation notes saved to backend and downloadable.
- Digital prescription creation.
- Doctor-scoped analytics for appointments, ratings and gross successful payments.

### Admin dashboard
- Verify doctor applications and inspect licence/certificate upload.
- Suspend/reactivate users and change Patient/Doctor roles.
- Manage departments and clinics.
- Monitor appointments, transactions, platform analytics and support tickets.
- Review public contact enquiries and save replies.

## Tech stack

Next.js App Router, React, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, React Hook Form/Zod, next-themes, Sonner, Express API and MongoDB Atlas.

## Local setup

1. Clone this repository and install:

   ```bash
   npm ci
   ```

2. Create `.env.local` from `.env.example`:

   ```bash
   API_URL=https://medora-server-b7vc.onrender.com
   NEXT_PUBLIC_IMGBB_API_KEY=
   ```

   `API_URL` is the server-side destination for the `/api/*` rewrite in `next.config.ts`. The browser always calls same-origin `/api/*`, keeping the JWT cookie first-party. ImgBB's browser upload key is public; never put database, JWT, Google or Stripe secrets in this frontend repository.

3. Start the frontend:

   ```bash
   npm run dev
   ```

4. Open http://localhost:3000. The backend must be running with its own environment configured.

## Useful commands

| Command | Purpose |
|---|---|
| `npm run dev` | Local development |
| `npm run build` | Production build |
| `npm start` | Serve production build |
| `npx tsc --noEmit` | Type check |
| `npm run lint` | ESLint |

## Architecture

The browser makes same-origin `/api/*` requests. Next.js rewrites them to the Express API using `API_URL`. This avoids browser-to-backend CORS and keeps the HttpOnly JWT session cookie first-party.

- Public pages use Server Components and `serverGet`.
- Authenticated dashboards use TanStack Query hooks in `src/lib/hooks`.
- Mutations invalidate feature query keys and use Sonner feedback.
- Shared UI is organised under `src/components`, with separate dashboard shells for Patient, Doctor and Admin.

## Important limitations

- Online mode is saved to the slot/appointment; no video-conferencing room/provider is integrated yet.
- Payment receipt PDFs are generated in the browser from backend-confirmed paid receipt details.
- Public contact replies are stored in the Admin inbox; automatic email delivery is not configured.
- Named clinical advisers, formal partner agreements, a central hotline and social profile URLs need project-owner verified information.

## Security

Never commit secrets. The frontend should contain only the API rewrite target and public upload key. Authentication, authorization, payment amount calculation, payment state transitions and ownership validation are enforced by the backend.
