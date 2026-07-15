# SoundBoard

A sound effects, loops, and sample-pack marketplace. Free and paid sounds,
creator uploads, categories, search/filters, and a help center with
tutorials — built with Next.js and a Node/Express + PostgreSQL API.

## Stack & why

| Layer      | Choice                          | Why |
|------------|----------------------------------|-----|
| Frontend   | Next.js 14 (App Router), TypeScript, CSS Modules | Server-side rendering for SEO, file-based routing matches the site's many pages (category/[slug], sounds/[id]), CSS Modules keep styles scoped and out of JS |
| Backend    | Node.js + Express + TypeScript  | Simple, fast to extend, huge ecosystem for the S3/Stripe/JWT pieces this needs |
| Database   | PostgreSQL + Prisma ORM         | Marketplace data is relational (users → sounds → purchases → payouts); Prisma gives type-safe queries and easy migrations |
| Storage    | S3-compatible (Cloudflare R2 recommended) | Audio files and images don't belong in the database or app server; R2 has no egress fees |
| Auth       | JWT access + refresh tokens, httpOnly cookies | Stateless, scales horizontally, refresh token rotation limits damage from a leaked access token |
| Payments   | Stripe Checkout + Stripe Connect | Connect lets creators receive payouts directly to their own Stripe account; platform takes an application fee automatically |

## Project structure

```
soundboard/
├── frontend/                 Next.js app
│   ├── app/                  routes (App Router)
│   │   ├── page.tsx           home
│   │   ├── sounds/[id]/       sound detail
│   │   ├── category/[slug]/   category listing
│   │   ├── search/            search + filters
│   │   ├── dashboard/         user dashboard
│   │   ├── creator/           creator dashboard
│   │   ├── admin/             admin dashboard
│   │   ├── login/ register/   auth pages
│   │   ├── help/              tutorials + FAQ
│   │   ├── sitemap.ts robots.ts
│   ├── components/            SoundCard, Waveform, Navbar, Footer, etc.
│   │   └── *.module.css       one CSS module per component
│   └── lib/mock-data.ts       typed mock data (swap for API calls — see below)
│
└── backend/                  Express API
    ├── prisma/schema.prisma   full DB schema — users, sounds, packs, purchases,
    │                          downloads, favorites, playlists, comments, ratings,
    │                          reports, notifications, follows
    └── src/
        ├── server.ts          app entry, security middleware
        ├── routes/            auth, sounds, uploads, checkout
        ├── controllers/       business logic
        ├── middleware/        JWT auth guard, role guard, zod validation
        └── lib/                prisma client, S3/R2 client
```

## Running it locally

**Frontend**
```bash
cd frontend
npm install
npm run dev        # http://localhost:3000
```
The frontend currently reads from `lib/mock-data.ts` so you can see and click through
every page immediately with no backend or database required.

**Backend**
```bash
cd backend
npm install
cp .env.example .env      # fill in DATABASE_URL, JWT secrets, Stripe & R2 keys
npx prisma migrate dev    # creates tables from schema.prisma
npm run dev                # http://localhost:4000
```

## Connecting frontend to backend (next step)

Right now the frontend pages import from `lib/mock-data.ts`. To go live:
1. Replace those imports with `fetch()` calls to the API routes already built
   (`GET /api/sounds`, `GET /api/sounds/:slug`, etc.)
2. Add a small `lib/api.ts` client that reads `NEXT_PUBLIC_API_URL` from env.
3. Move `SoundCard`'s play button from a stub `useState` toggle to actually
   loading the preview audio URL returned by the API.

## What's implemented vs. what's scaffolded

**Fully implemented (real, working logic):**
- Complete Prisma schema covering every entity in the spec
- Auth: register/login/logout/refresh/verify-email/password-reset, with
  bcrypt hashing, JWT rotation, rate limiting on auth endpoints
- Role-based route guards (Guest/User/Creator/Admin)
- Sound search/filter/sort/pagination API
- Presigned direct-to-storage upload flow (S3/R2)
- Stripe Checkout session creation + webhook that records purchases and pays
  creators via Stripe Connect application fees
- Every frontend page from the spec, fully responsive, with real SEO metadata,
  a dynamic sitemap, robots.txt, and Schema.org structured data on sound pages

**Scaffolded / needs your input to finish (not fake — just needs real
credentials and product decisions only you can make):**
- Email sending (verification, password reset) — the token logic is done;
  wire up `nodemailer` with your SMTP provider in `auth.controller.ts`
  where the `// TODO` comments are
- Admin moderation actions (approve/reject reports) — the data model and
  listing page exist; the action endpoints are the next controller to write
- Waveform generation on upload — currently the frontend fakes waveform bars;
  a real pipeline would run `ffmpeg`/`audiowaveform` on upload and store the
  peaks in `Sound.waveformJson`
- PWA manifest, i18n, dark/light mode toggle — straightforward additions,
  scoped out of this pass to focus on the marketplace core first

## Suggested build order from here

1. Wire frontend to the live API (swap mock-data for fetch calls)
2. Get Stripe test mode + Cloudflare R2 test bucket working end-to-end for
   one sound: upload → publish → buy → download
3. Email verification + password reset emails
4. Admin moderation actions
5. Waveform generation pipeline
6. PWA / i18n / polish
