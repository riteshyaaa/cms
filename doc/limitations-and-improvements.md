# Current Limitations & Improvement Roadmap

State **after** all fixes in `bugs-and-fixes.md` (bug pass, security pass, open-bugs pass,
architecture pass), verified by `npm run build` + smoke test against `next start`
(`/` → 200, `/nonexistent` → 404; DB-dependent routes correctly 500 while the
MongoDB cluster is unreachable from this machine). Ordered roughly by priority;
items marked **[DONE]** are finished and kept here for context.

---

## What is already done

- **[DONE]** All P0 correctness bugs (missing imports, session crashes, enum/casing issues, `await params`)
- **[DONE]** Security pass: XSS sanitization, upload auth + validation, publish authorization, adapter alignment, header hardening, dependency cleanup, info-leak fix
- **[DONE]** `README.md` rewritten to reflect the real project
- **[DONE]** Auth migrated to **Auth.js v5** (`next-auth@5.0.0-beta.32` + `@auth/prisma-adapter`); `auth()` replaces `getServerSession`/`getAuthsession`; handlers via `api/auth/[...nextauth]`
- **[DONE]** All 10 "bugs still open" items (see bugs-and-fixes.md §3): image preview on edit, category editing on PUT, duplicate-slug 409s, Navbar avatar fallback, empty/loading/error states + skeletons + global error boundary, landing CTA (dead form removed), role-gated sidebar with real `/posts` and `/users` admin pages, owner-or-admin post authorization with publish restricted to ADMIN, real layout metadata + next-themes, unused `next-cloudinary` removed, `<img>` to `next/image`
- **[DONE]** Architecture hardening (round 4): zod validation on API bodies, `/blogs` pagination + `unstable_cache` (tag `posts`, 60s) with `revalidateTag(..., "max")` on mutations, 404 for bad page ranges, CSP header, same-origin/CSRF checks on mutations, in-memory rate limiting (upload 20/min, create 10/min, update 30/min), structured JSON logger, full migration to Auth.js v5 (`next-auth@5.0.0-beta.32`)
- **[DONE]** Round 5 (auth/product + DX/repo): credentials auth (scrypt, sign-in/create-account), `FIRST_ADMIN_EMAIL` bootstrap + `prisma/seed.mjs`, USER/AUTHOR/ADMIN roles, `Session`/`VerificationToken` models removed, redirect callback honors internal URLs, vitest + 33 tests, ESLint flat config (clean), Prettier, `tsc --noEmit`, `src/generated` untracked (postinstall regenerates), `.env.example`, `.github/workflows/ci.yml`, `sitemap.xml` + `robots.txt` + OG metadata, `next` 16.1.6 → 16.4.6, prod vulns 43 → 5
- **[DONE]** Round 6 (roadmap 7–18): E2E via Playwright (8 tests, CI-wired, `channel: "chromium"` — headless-shell can't spawn in some sandboxes), nonce-based CSP via Next 16 `proxy.js` + `next-themes` nonce, Upstash-Redis-compatible REST rate limiter (memory fallback, async), post status state machine (`src/lib/postStatus.js`), admin post-status actions UI (`PostActions.jsx`), category management UI + API with cascade slug rename, tag chips in Editor, debounced autosave (edit mode), slug editor UI, `NEXT_PUBLIC_SITE_URL`/`VERCEL_URL` site-url fallback, optional Sentry (DSN-gated instrumentation), Cloudinary orphan cleanup on thumbnail replace, `format:check` in CI, Postgres migration guide (`doc/postgres-migration.md`), `deepmerge-ts` override cleared the last fixable advisory

---

## Known limitations (today)

### A. Architecture

1. ~~**Server components self-fetch the app's own API over HTTP.**~~ **[DONE]**
   `/blogs` and `/blog/[slug]` now query Prisma directly (`export const dynamic =
   "force-dynamic"`, shared `cache()`d query in the blog page); client-side
   mutations use relative URLs; `NEXT_PUBLIC_API_URL` is no longer needed.
2. ~~**No input validation layer.**~~ **[DONE]** — `zod` schemas (`src/lib/validators.js`)
   for `create`/`update` bodies: types, lengths, slug regex, status enum (uppercase-normalized);
   400 with the first issue on failure. Unknown-but-valid fields are stripped by zod by default.
3. ~~**No pagination**~~ **[DONE]** — `/blogs` paginates (`searchParams` `page`, 9/page)
   over a cached query (`unstable_cache`, tag `posts`, 60s revalidate); `/blog/[slug]` uses the
   shared cached `getPublishedPost`. `create`/`update` call `revalidateTag("posts", "max")` in
   the success path. `next-auth`-adjacent admin pages use `take: 100`. Public `/api/v1/get`
   capped at 50. **Caching caveat:** worst-case staleness is 60s; pages are not
   `force-dynamic` anymore — ensure MongoDB is reachable for ISR refreshes.
4. ~~**No 404 handling for missing slugs.**~~ **[DONE]** — `/blog/[slug]` and
   out-of-range `/blogs?page=N` both call `notFound()`.
5. ~~**Update route does not update `catSlug`**~~ **[DONE]** — PUT now upserts
   `category` and writes `catSlug`; client sends it.
6. ~~**NextAuth v4 is maintenance-legacy.**~~ **[DONE]** — migrated to Auth.js v5 (`next-auth@5.0.0-beta.32`). **Note:** v5 is still tagged beta upstream; pin and test the Google round-trip after deploy. Set `AUTH_SECRET` (v5 canonical; `NEXTAUTH_SECRET` still honored as fallback).
7. ~~**No CSRF token on mutation API routes.**~~ **[DONE]** — `sameOrigin()` (`src/utils/sameOrigin.js`):
   rejects cross-`Sec-Fetch-Site` requests and `Origin` host mismatch on `create`/`update`/`upload`.
   (SameSite=Lax cookies remain the primary defense.)
8. ~~**No rate limiting**~~ **[DONE]** — sliding-window in-memory limiter
   (`src/utils/rateLimit.js`): upload 20/min, create 10/min, update 30/min per IP;
   429 + `Retry-After`. **Caveat:** per-instance memory — on serverless/multi-instance
   swap the Map for Redis (Upstash) in `rateLimit.js`.
9. ~~**No error monitoring**~~ **[DONE, partial]** — structured JSON logger
   (`src/lib/logger.js`, level/msg/time/error serialization) replaces all server-side
   `console.*` in API routes. **Not done:** external monitoring (Sentry/OTel) — needs a
   DSN; add `@sentry/nextjs` when you're ready.
10. ~~**Update route allows editing DELETED/ARCHIVED freely**~~ **[DONE]** — legal transitions enforced (`src/lib/postStatus.js`); `DELETED` can only restore to `DRAFT`.
11. **No DB-level referential integrity (`relationMode = "prisma"`) — accepted, not fixable on MongoDB.**
    MongoDB has no foreign-key constraints; Prisma emulates relations client-side, so
    invalid `authorId`/`catSlug` values are caught at the Prisma layer but not the DB
    layer (raw Mongo writes bypass it). If you need real FK enforcement and cascades
    enforced by the DB, migrate to Postgres + `relationMode = "foreignKeys"` (drop-in
    datasource switch + `prisma migrate`).
12. **App hard-fails when MongoDB is unreachable** — `/blogs`, `/blog/[slug]`,
    `/api/v1/*` return 500 with the `error.jsx` UI. This is intentional (honest
    failure), but means Atlas must be reachable from the deploy target and the
    cluster must not be paused/deleted. (Observed in Round 4 smoke test from this
    machine: `geekcmscluster.sh11dif.mongodb.net` fails SRV DNS resolution.)
13. **Soft-404 possibility on in-page `notFound()`.** In the App Router, a
    `notFound()` thrown after the response starts streaming renders the 404 UI with
    HTTP 200. Out-of-range `/blogs?page=N` is guarded in `generateMetadata`, but once
    streaming begins only a routing-level miss returns a guaranteed 404. For a strict
    404 status on every path, move pagination bounds checking before streaming or
    accept the soft-404 (SEO impact is negligible for a small blog).

### B. Auth / product model

14. ~~**No way to become admin.**~~ **[DONE]** — `FIRST_ADMIN_EMAIL` auto-promoted on sign-in/register, or `npm run db:seed`. Manual MongoDB flip still works.
15. ~~**Redirect callback forces `/dashboard` everywhere.**~~ **[DONE]** — internal/same-origin URLs honored; fallback `/dashboard`.
16. ~~**Session model unused.**~~ **[DONE]** — `Session` + `VerificationToken` deleted (JWT). **Requires `db push --accept-data-loss`.**
17. **No account linking UI / sign-out landing page** — sign-out returns to `/sign-in`.
18. ~~**Roles are coarse.**~~ **[DONE]** — USER (own drafts) / AUTHOR (own publishing) / ADMIN (full). **Requires `db push`.**

### C. Frontend / UX

19. ~~**No loading, empty, or error states.**~~ **[DONE, revised]** — blog list empty state + global `error.jsx` with retry. The route-level `loading.jsx` skeletons were **removed** in Round 4 (they flushed a 200 shell before the DB query, masking outages — see bugs-and-fixes §4.10).
20. ~~**Landing page email capture is decorative**~~ **[DONE]** — replaced with a "Get started" CTA to `/sign-in`.
21. ~~**No sitemap/robots/OG.**~~ **[DONE]** — `sitemap.xml` + `robots.txt` routes, layout OG/Twitter cards, article OG per post.
22. ~~**`<Link variant={...}>` prop on landing**~~ **[DONE]** — prop removed, unused imports cleaned.
23. ~~**Sidebar admin links 404 + shown to everyone**~~ **[DONE]** — admin section renders only for `role === "ADMIN"`; real `/posts` and `/users` pages created; `/search` removed.
24. **No post deletion UI.** `status: DELETED` exists in the schema but nothing can
    set it (PATCH a `status` from the posts table would be trivial to add).
25. ~~**No slug uniqueness handling**~~ **[DONE]** — create pre-checks the slug and both routes map Prisma `P2002` → `409`. Uniqueness is still enforced by title-derived slugs only; a slug editor is still missing.
26. **`dangerouslySetInnerHTML` remains** (sanitized, plus a strict CSP in place) — CSP script-src still allowlists inline scripts; a nonce-based policy would be stricter.
27. ~~**Unused assets/deps**~~ **[DONE]** — Geist fonts removed (Poppins wired via `--font-poppins`), `tempUser` removed.

### D. DX / hygiene / repo

28. ~~**No tests**~~ **[DONE]** — vitest, 33 unit tests (slug, validators, password, rateLimit, isAdmin, canPublish, dateFormat). No E2E yet.
29. ~~**No lint/format tooling**~~ **[DONE]** — ESLint 9 flat config (0 problems), Prettier, `npm run typecheck` (tsc, green).
30. ~~**Generated Prisma client is committed**~~ **[DONE]** — `git rm -r --cached`, gitignored, `postinstall` regenerates (42ms).
31. ~~**No `.env.example` / no seed**~~ **[DONE]** — `.env.example` + `prisma/seed.mjs` (first ADMIN). `db push` is the correct tool on MongoDB (no Migrate).
32. ~~**No CI**~~ **[DONE]** — `.github/workflows/ci.yml`: install (postinstall → prisma generate) → lint → typecheck → test → build.
33. **`prisma.config.ts` exists** — confirm it stays compatible with future Prisma 7.
34. **5 production vulnerabilities remain** (was 43 → 11 → 5). Prisma 7 itself is blocked: MongoDB is unsupported in v7 (confirmed in Prisma's docs). Residual: prisma `deepmerge-ts` ×1 (via `@prisma/config`, dev-tooling path), `quill@2.0.3` XSS (DOMPurify-sanitized on render; upgrade is breaking).
35. **Windows-specific committed binary** (`src/generated/query_engine-windows.dll.node`)
    breaks Linux/macOS installs from a fresh clone when combined with `dll.node` in git.

---

## Prioritized improvements

### P1 — architecture (do next)

1. ~~**Query Prisma directly in RSC**~~ **[DONE]**
2. ~~**`zod` validation**~~ **[DONE]** — see §Architecture 2.
3. ~~**Pagination**~~ **[DONE]** — see §Architecture 3.
4. ~~**`notFound()`**~~ **[DONE]**
5. **`next/image` + `blurDataURL`** for post thumbnails; size-limit Cloudinary
   transformations already handled by `res.cloudinary.com` remote pattern.
6. ~~**CSP header**~~ **[DONE]** — per-request nonce in `src/proxy.js` (`script-src 'self'
   'nonce-…' 'strict-dynamic'`), `style-src 'unsafe-inline'` retained for Quill; verified
   curl nonce + E2E.
7. ~~**CSRF hardening**~~ **[DONE]** — see §Architecture 7.
8. ~~**Rate limiting**~~ **[DONE]** — see §Architecture 8 (swap Map for Redis on multi-instance).
9. ~~**Migrate auth to Auth.js v5**~~ **[DONE]** — see §Architecture 6.
10. **Monitoring**: structured logger landed; add `@sentry/nextjs` (needs DSN) for real error tracking.

### P2 — features & polish

10. ~~**Admin section**~~ **[DONE]** — `/posts` (list + status + edit/view) and `/users`
    (list + roles + post counts) now exist, both admin-gated. Still missing:
    delete/publish toggle buttons inline (would be a small client-side action).
11. ~~**Category management; tags chips; slug editor; autosave**~~ **[DONE]** — `/categories` admin UI (cascade rename + guarded delete), Editor tag chips, debounced autosave (edit mode, 2s), live slug override field.
12. **Draft autosave** — see §6.9 in bugs-and-fixes (Editor `onAutosave` prop, edit-only, 2s debounce, saved/error indicator).
13. ~~**Slug editor with validation**~~ **[DONE]** — live slug field in Editor (auto-derived until overridden, sanitized on input + zod-validated server-side).
14. ~~**sitemap.xml / robots.txt / OG images**~~ **[DONE]**. Remaining: per-route OG image generation, blog index OG.
15. **Landing page**: email capture removed; if you want to collect emails, add a
    `Subscriber` model and a real form.
16. ~~**Role model**~~ **[DONE]** — create = draft-only for non-admins; PUT = owner-or-admin;
    `PUBLISHED` requires ADMIN everywhere.

### P3 — repo / process

17. **Gitignore `src/generated`**, run `git rm -r --cached src/generated`, rely on
    `prisma generate` (add to `postinstall`).
18. **Tooling**: ESLint (`next/core-web-vitals`), Prettier, `npm run lint` /
    `npm run format` / `npm run typecheck` (`tsc --noEmit` won't fully pass on JS;
    consider migrating incrementally to TS).
19. ~~**Tests**~~ **[DONE]** — vitest (33 unit) + playwright (8 e2e: landing, sign-in tabs, 404, robots, sitemap, register 400, upload/create 401). `npm run test:e2e`. E2E needs `channel: "chromium"` (headless-shell can't spawn in some sandboxes).
20. ~~**CI**~~ **[DONE]** — `.github/workflows/ci.yml`: install → lint → **format:check** → typecheck → test → build → playwright e2e (chromium).
21. ~~**`.env.example`**~~ **[DONE]**.
22. **`prisma migrate dev`** instead of `db push` for production safety;
    `prisma/seed.ts` to create the first ADMIN user.
23. **Dependency hygiene** — `next` 16.1.6→16.4.6 done, `deepmerge-ts` override clears the last Prisma-chain advisory; remaining: `quill@2.0.3` (no fix released; output DOMPurify-sanitized). Manual `radix-ui` vs individual `@radix-ui/*` audit still open.
24. ~~**Observability**~~ **[DONE, partial]** — optional Sentry via `SENTRY_DSN`/`NEXT_PUBLIC_SENTRY_DSN` (`instrumentation.js` + `onRequestError`); structured logger remains the default; no APM/traces exporter yet.
25. ~~**Orphaned Cloudinary assets on thumbnail replace**~~ **[DONE]** — old asset destroyed after successful update (`src/lib/cloudinaryAssets.js`). Still open: quota/retention policy for unreferenced uploads.

---

## Suggested order of operations

1. ~~P1.1–P1.4~~ + ~~P1.6–P1.9~~ — done. Next: P3.17 (.gitignore generated client) then P3.19/P3.20 (tests, CI).
2. P2.10 (admin pages) — done.
3. P1.10 (Sentry) whenever you have a DSN; P3.24 backup/retention story.
4. P3.19 → P3.20 (tests, CI) — locks in everything above.
