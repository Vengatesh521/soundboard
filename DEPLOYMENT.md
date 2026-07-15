# SoundBoard — Database & Production Deployment Guide

This walks through everything from "I just installed Postgres" to "the site is
live on the internet with a real, empty database ready for your own uploads."

---

## Part 1 — Local Postgres setup (do this first)

### 1. Create the database

```bash
# macOS/Linux, if Postgres is running locally
createdb soundboard

# or from the psql prompt
psql -U postgres
CREATE DATABASE soundboard;
\q
```

### 2. Point the backend at it

```bash
cd backend
cp .env.example .env
```

Edit `.env` and set:
```
DATABASE_URL="postgresql://YOUR_USER:YOUR_PASSWORD@localhost:5432/soundboard"
```
Replace `YOUR_USER`/`YOUR_PASSWORD` with your actual Postgres credentials (on
many local installs the user is `postgres` and there's no password, or the
password is whatever you set during install).

### 3. Create the tables

```bash
npm install
npx prisma migrate dev --name init
```
This reads `prisma/schema.prisma` and creates every table (users, sounds,
sample packs, purchases, etc.) in your `soundboard` database.

### 4. Seed categories only — no dummy sounds

```bash
npm run prisma:seed
```
This runs `prisma/seed.ts`, which inserts the 22 categories (UI Sounds, Meme,
Drum Samples, etc.) and **nothing else**. Your database starts completely
empty of sounds — no dummy/demo data ever touches it. You upload everything
yourself from here.

### 5. Start the backend

```bash
npm run dev
```
You should see `SoundBoard API running on port 4000`. Visit
`http://localhost:4000/health` — it should return `{"ok":true}`.

### 6. Point the frontend at the backend

```bash
cd ../frontend
cp .env.local.example .env.local
```
Set:
```
NEXT_PUBLIC_API_URL="http://localhost:4000"
```
Then:
```bash
npm install
npm run dev
```

**This one env var is the switch that changes everything.** With it unset,
every page shows the built-in demo catalog (545 synthesized sounds) so you can
preview the design. With it set and pointed at a real (currently empty)
backend, every section — Popular, Featured, Trending, Search, Categories, All
Sounds — fetches from your real database instead, and shows an honest "no
sounds yet, upload one" message until you add content via `/admin/upload`.

### 7. Create your first admin user

There's no signup flow for the ADMIN role by design (you don't want random
users granting themselves admin). Create yourself directly in the database:

```bash
cd backend
npx prisma studio
```
This opens a GUI at `http://localhost:5555`. Register a normal account first
through the site (`/register`), then in Prisma Studio find your user row in
the `User` table and change `role` from `USER` to `ADMIN`. Save.

Now log in and visit `/admin/upload` — you're ready to upload real sounds and
bundles.

---

## Part 2 — Deleting/avoiding dummy data

The 545 "dummy" sounds you've seen throughout development are **not stored in
any database** — they're generated entirely in the frontend's JavaScript
(`frontend/lib/sound-catalog.ts`) purely so the site has something to show
before you connect a real backend. There is nothing to delete from a database
because they were never in one.

Once `NEXT_PUBLIC_API_URL` is set and your database is seeded with only
categories (Part 1, step 4), the dummy catalog stops being used automatically
— every page switches to live mode. If you ever want to remove the demo
catalog from the codebase entirely (e.g. before your first production
deploy), that's optional and purely cosmetic; leaving it in costs nothing
since it's just unused code once you're in live mode.

If you want to wipe a real database back to empty (e.g. after testing
uploads), run:
```bash
cd backend
npx prisma migrate reset
```
This drops and recreates every table, then automatically re-runs the seed
script (categories only). Confirm when prompted — this is destructive.

---

## Part 3 — Fixing the "too large for git" problem

If a git push is failing because the project is too large, it's almost
certainly `node_modules/` (can easily be 300MB+) or a `.next/` build folder
getting included. **Neither should ever be committed.** I've added a
`.gitignore` at the project root that excludes both, plus `.env` files and any
stray audio files.

If you already committed `node_modules` in a previous commit, the `.gitignore`
alone won't remove it from git history — you need to untrack it once:
```bash
git rm -r --cached node_modules frontend/node_modules backend/node_modules
git commit -m "Remove node_modules from version control"
```
Anyone cloning the repo just runs `npm install` in `frontend/` and `backend/`
to regenerate it locally.

**Audio files should never be committed to git at all, in either direction.**
They're not source code — they're user-generated content that belongs in
object storage (Cloudflare R2 or S3), which is exactly what the presigned
upload flow in `/admin/upload` already does: the browser uploads the file
directly to R2, and only a URL (a few bytes of text) gets saved in Postgres.
Multi-gigabyte files never touch your git repo or even your server.

---

## Part 4 — Going to production

### Recommended hosting split

| Piece | Recommended host | Why |
|---|---|---|
| Frontend (Next.js) | Vercel | Built by the Next.js team, zero-config, generous free tier |
| Backend (Express) | Render or Railway | Simple Node deploys, persistent process (unlike serverless) |
| Database (Postgres) | Neon, Supabase, or Railway Postgres | Free tier available, managed backups |
| Object storage | Cloudflare R2 | No egress fees — important since you're serving audio files |

### Step by step

**1. Managed Postgres**
Create a free Postgres instance on Neon (neon.tech) or Supabase. Copy the
connection string it gives you — this becomes your production `DATABASE_URL`.

**2. Cloudflare R2 bucket**
- Create an R2 bucket (e.g. `soundboard-assets`)
- Create an R2 API token with read/write access
- Enable public access on the bucket (or set up a custom domain for it) so
  `S3_PUBLIC_URL` serves files directly
- Fill in `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`,
  `S3_BUCKET`, `S3_PUBLIC_URL` in your backend's production env

**3. Deploy the backend (Render example)**
- New Web Service → connect your git repo → root directory `backend`
- Build command: `npm install && npm run build && npx prisma generate`
- Start command: `npx prisma migrate deploy && npm start`
- Add every variable from `backend/.env.example` as real environment
  variables in Render's dashboard (never commit the real `.env`)
- Set `CLIENT_URL` to your future frontend domain (e.g.
  `https://soundboard.yourdomain.com`) — this is what CORS checks against
- After first deploy, run the category seed once via Render's shell:
  `npx ts-node prisma/seed.ts`

**4. Deploy the frontend (Vercel example)**
- Import the repo → root directory `frontend`
- Add environment variable `NEXT_PUBLIC_API_URL` = your Render backend URL
  (e.g. `https://soundboard-api.onrender.com`)
- Deploy

**5. Stripe (only needed if you actually use paid uploads)**
- Switch from test keys to live keys in the backend env
- Add a production webhook endpoint in the Stripe dashboard pointing to
  `https://your-backend-domain/api/checkout/webhook`
- Copy the new webhook signing secret into `STRIPE_WEBHOOK_SECRET`

**6. Custom domain + HTTPS**
Both Vercel and Render provision HTTPS automatically once you point a domain
at them — just add your domain in each dashboard and update your DNS
(usually a CNAME record) as instructed.

**7. Final checklist before calling it live**
- [ ] `DATABASE_URL` points to production Postgres, not localhost
- [ ] Category seed has been run against production DB
- [ ] `NEXT_PUBLIC_API_URL` on Vercel points to the production backend
- [ ] `CLIENT_URL` on the backend points to the production frontend
- [ ] R2 bucket is reachable publicly at `S3_PUBLIC_URL`
- [ ] You've created your admin user and promoted it via Prisma Studio
      (connect Prisma Studio to the production `DATABASE_URL` temporarily,
      or run it through an SSH tunnel — never expose Prisma Studio publicly)
- [ ] Test one full upload end-to-end on the live site before announcing it

---

## Quick reference — every env var that matters

**Backend (`backend/.env`)**
```
DATABASE_URL            # production Postgres connection string
JWT_ACCESS_SECRET       # long random string, keep secret
JWT_REFRESH_SECRET      # different long random string
CLIENT_URL              # your production frontend URL, for CORS
S3_ENDPOINT             # R2 endpoint
S3_ACCESS_KEY_ID        # R2 token
S3_SECRET_ACCESS_KEY    # R2 token secret
S3_BUCKET               # R2 bucket name
S3_PUBLIC_URL           # public URL your R2 bucket is served from
STRIPE_SECRET_KEY       # only if using paid uploads
STRIPE_WEBHOOK_SECRET   # only if using paid uploads
```

**Frontend (`frontend/.env.local` in dev, or Vercel env vars in prod)**
```
NEXT_PUBLIC_API_URL     # your backend's URL — the master on/off switch
                        # for live vs. demo mode across the whole site
```
