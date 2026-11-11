# GeekCMS — Project Documentation

This folder documents the state of the GeekCMS project: what was broken, how it
was fixed, what remains limited today, and what to do next.

## Documents

| File | What it covers |
| --- | --- |
| [overview.md](./overview.md) | Project context: stack, routes, data model, env vars, auth model |
| [bugs-and-fixes.md](./bugs-and-fixes.md) | Every bug and security issue found during inspection, and exactly how each was fixed |
| [limitations-and-improvements.md](./limitations-and-improvements.md) | Current limitations (after fixes) and a prioritized improvement roadmap |

## Project context (as inspected)

**What it is:** A dark-themed blog/CMS ("GeekCMS") — write rich-text posts in an
editor, upload cover images, publish to a public blog.

**Stack**

- Next.js 16 (App Router) + React 19, JavaScript (jsconfig, no TS), path alias `@/* → ./src/*`
- Tailwind CSS v4 + shadcn/ui (New York style) + lucide-react + sonner toasts
- MongoDB via Prisma 6 (`relationMode = "prisma"`, generated client in `src/generated`)
- Auth.js v5 (`next-auth@5.0.0-beta.32`) — Google + email/password credentials (scrypt), JWT sessions, + `@auth/prisma-adapter`; roles `USER`/`AUTHOR`/`ADMIN`
- Cloudinary for image uploads; react-quill-new + react-hook-form for the editor

**Routes**

- `/` landing · `/blogs` public list · `/blog/[slug]` public post (+ `generateMetadata`)
- `/draft` create · `/draft/[slug]` edit · `/dashboard` signed-in landing · `/sign-in`
- API: `api/auth/[...nextauth]` · `api/upload` (Cloudinary) ·
  `api/v1/(blog)/create` · `get` · `get/[slug]` · `update/[slug]`

**Data model** (`prisma/schema.prisma`): `User` (role `USER`/`ADMIN`), `Post`
(title, unique `slug`, content, `thumbnail`, `desc`, `keywords`, `excerpt`,
`catSlug → Category`, `authorId → User`, `status`: `DRAFT`/`PUBLISHED`/`DELETED`/`ARCHIVED`),
`Category`, plus NextAuth `Account`/`Session`/`VerificationToken`.

**Environments used:** `DATABASE_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`,
`AUTH_SECRET` (or `NEXTAUTH_SECRET` as fallback), `AUTH_URL`/`NEXTAUTH_URL`, `CLOUDINARY_CLOUD_NAME`,
`CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.

**How to run:** `npm install` → `npx prisma generate && npx prisma db push` →
`npm run dev`. Production check: `npm run build` (passes as of the fixes documented here).

**Auth model:** Google OAuth (Auth.js v5) → JWT session. `jwt()` callback embeds `id`, `email`,
`image`, `role` from the DB user into the token; `session()` copies them to
`session.user`. Admin = `user.role === "ADMIN"` (must be set manually in MongoDB).

**Verification status:** `npm run build` passes. No automated tests exist; OAuth
and database flows were not executed end-to-end in this pass.
