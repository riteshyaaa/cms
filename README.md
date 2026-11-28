# GeekCMS

A simple, dark-themed blog/CMS built with Next.js. Write posts in a rich-text editor, upload cover images, and publish to a public blog — all backed by MongoDB.

**Optional environment variables** (see `.env.example`): Upstash Redis REST for rate limiting across instances, Sentry DSN for error tracking, `NEXT_PUBLIC_SITE_URL` for production sitemap/robots.

## Documentation

See [`doc/`](./doc) for project context, a log of fixed bugs/security issues, and a prioritized improvement roadmap.

## Features

- Email/password or Google sign-in (Auth.js v5) with role-based access (`USER` / `AUTHOR` / `ADMIN`)
- First-admin bootstrap via `FIRST_ADMIN_EMAIL` (auto-promoted on first sign-in) or `npm run db:seed`
- Rich text editor (React Quill) with cover image upload via Cloudinary
- Create, edit, and publish drafts (`/draft`, `/draft/[slug]`)
- Public blog listing (`/blogs`, paginated) and single post pages (`/blog/[slug]`) with SEO metadata + dynamic OpenGraph images
- Categories auto-created from the post's category slug
- Admin dashboard (`/posts`, `/users`, `/categories`) with role-gated navigation
- Status state machine for posts (draft ↔ published → archived → deleted, restore supported)
- Tag chips, live slug editing, debounced autosave when editing a post
- `sitemap.xml` + `robots.txt` generated from published posts

## Tech Stack

- **Framework:** Next.js 16 (App Router) + React 19
- **Styling:** Tailwind CSS v4 + shadcn/ui + lucide-react
- **Database:** MongoDB via Prisma 6 (generated client in `src/generated`)
- **Auth:** Auth.js v5 (`next-auth@5.0.0-beta.32`) with Google provider (JWT sessions) + `@auth/prisma-adapter`
- **Hardening:** zod validation, rate limiting, CSRF origin checks, CSP + security headers, structured JSON logging
- **Images:** Cloudinary (`/api/upload`)
- **Editor:** react-quill-new + react-hook-form

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root with:

See [`.env.example`](./.env.example) for every variable with documentation. Create a `.env` file in the project root:

```bash
# MongoDB connection string (Prisma)
DATABASE_URL="mongodb+srv://..."

# First-run bootstrap: this email becomes ADMIN on first sign-in/register/seed
FIRST_ADMIN_EMAIL="admin@example.com"

# Google OAuth (optional — email/password works without it)
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
AUTH_SECRET="..."            # Auth.js v5 (NEXTAUTH_SECRET works as fallback)
AUTH_URL="http://localhost:3000"  # or NEXTAUTH_URL as fallback

# Cloudinary (image uploads, stored in the `cms-images` folder)
CLOUDINARY_CLOUD_NAME="..."
CLOUDINARY_API_KEY="..."
CLOUDINARY_API_SECRET="..."
```

### 3. Generate the Prisma client and push the schema

```bash
npm run db:generate   # prisma generate (also runs automatically on npm install)
npm run db:push       # prisma db push (MongoDB — Migrate does not apply)
npm run db:seed       # promote FIRST_ADMIN_EMAIL to ADMIN (optional)
```

> Important: after pulling changes that alter `prisma/schema.prisma` (e.g. the `AUTHOR` role), run `npm run db:push -- --accept-data-loss`.

### 4. Run the dev server

```bash
npm run dev
```

Open http://localhost:3000 — sign in with Google or create an email/password account.

## Scripts

| Command              | Description                                  |
| -------------------- | -------------------------------------------- |
| `npm run dev`        | Start the dev server                         |
| `npm run build`      | Build for production                         |
| `npm start`          | Start the prod server                        |
| `npm run lint`       | ESLint (flat config, `next/core-web-vitals`) |
| `npm run typecheck`  | `tsc --noEmit`                               |
| `npm test`           | Vitest unit tests (`tests/`)                 |
| `npm run test:e2e`   | Playwright smoke tests (`e2e/`, needs build) |
| `npm run format`     | Prettier write                               |
| `npm run format:check` | Prettier check (CI)                        |
| `npm run db:generate`| Regenerate Prisma client (auto on install)   |
| `npm run db:push`    | Push schema to MongoDB (dev)                 |
| `npm run db:seed`    | Seed first ADMIN from `FIRST_ADMIN_EMAIL`      |

## Project Structure

```
prisma/schema.prisma        # MongoDB models (User, Post, Category, Account)
prisma/seed.mjs             # Promote FIRST_ADMIN_EMAIL to ADMIN (raw Mongo driver)
src/app/                    # App Router pages and API routes
  page.js                   # Landing page
  blogs/                    # Public blog listing (paginated)
  blog/[slug]/              # Public single post (+ generateMetadata)
  draft/                    # Create post
  draft/[slug]/             # Edit existing post
  posts/  users/            # Admin pages (role-gated)
  dashboard/                # Signed-in landing
  (auth)/sign-in/           # Google + email/password sign-in
  api/auth/[...nextauth]/   # Auth.js v5 handler
  api/register/             # Email sign-up
  api/upload/               # Cloudinary image upload
  api/v1/(blog)/            # create / get / get/[slug] / update/[slug]
src/components/             # Editor, ImageUpload, Navbar, AppSidebar, ui/ (shadcn)
src/lib/                    # auth (Auth.js v5), Prisma singleton, logger, validators, posts (cached queries)
src/utils/                  # isAdmin, canPublish, rateLimit, sameOrigin, dateFormat
tests/                      # Vitest unit tests
```

## Notes

- Post status is one of `DRAFT`, `PUBLISHED`, `DELETED`, `ARCHIVED` (see `PostStatus` enum in `prisma/schema.prisma`).
- Public API routes only return posts with status `PUBLISHED`.
- Image uploads go through `/api/upload` → Cloudinary folder `cms-images`; the returned URL is stored as the post's `thumbnail`.
- Blog pages use cached Prisma queries (`unstable_cache`, 60s, tag `posts`); mutations invalidate them via `revalidateTag("posts", "max")`.
- `/blogs` is paginated (9 posts/page) via `?page=`; out-of-range pages 404.
- Public pages query Prisma directly (no internal HTTP fetch); client mutations call the API routes via relative URLs.
