# Bugs & Security Issues — Found and Fixed

All items below were found by code inspection and fixed in two passes
(bug-fix pass, then security pass). Each entry lists the original defect,
why it mattered, and the fix. **Status: build passes (`npm run build`).**

---

## 1. Correctness bugs

### 1.1 Missing `prisma` imports → runtime crash
- **Files:** `src/app/api/v1/(blog)/create/route.js`, `.../get/[slug]/route.js`, `.../update/[slug]/route.js`
- **Defect:** Route handlers called `prisma.*` without importing it. Every create/get-single/update request would throw `ReferenceError: prisma is not defined` → 500.
- **Fix:** Added `import { prisma } from "@/lib/prisma"` to all three routes.

### 1.2 Session crash in create route
- **File:** `create/route.js`
- **Defect:** `!session.user.id` evaluated before checking `session` — unauthenticated requests threw `TypeError` instead of 401.
- **Fix:** `if (!session?.user?.id) → 401 Unauthorized` before any field access.

### 1.3 Wrong default post status
- **File:** `create/route.js`
- **Defect:** Default status was `"draft"` (lowercase), not a valid `PostStatus` enum value → Prisma error on create when `status` omitted.
- **Fix:** Default `"DRAFT"`, and input is uppercase-normalized and validated against `["DRAFT", "PUBLISHED", "ARCHIVED"]` (invalid → 400).

### 1.4 `await params` missing in PUT (Next.js 16 breaking change)
- **File:** `update/[slug]/route.js`
- **Defect:** `const { slug } = params;` — in Next 16 `params` is a Promise; the slug was `undefined`, breaking find/update.
- **Fix:** `const { slug } = await params;`. (GET already awaited.)

### 1.5 Status code misuse in update route
- **File:** `update/[slug]/route.js`
- **Defect:** Unauthenticated PUT returned `403 Forbidden` (should be `401`); POST create had the same class of issue.
- **Fix:** `401` for missing/invalid session. `403` reserved for authenticated-but-not-authorized.

### 1.6 `isAdmin.js` logic fully broken
- **File:** `src/utils/isAdmin.js`
- **Defects:**
  - `emailMatches` was an **array** of booleans used directly as a condition (always truthy when non-empty).
  - Substring semantics inverted (`listedEmail.includes(userEmail)` matches almost anything).
  - Compared `role == "admin"` against enum `"ADMIN"` (never equal).
  - Hardcoded email whitelist, including a typo'd address (`ritesh@ga=mail.com`).
- **Fix:** Rewritten as a single check: `session?.user?.role === "ADMIN"`. Email whitelist deleted entirely — role is the single source of truth.
- **Action required:** promote your own user to `role: "ADMIN"` in MongoDB.

### 1.7 Editor loaded wrong fields when editing a post
- **File:** `src/components/Editor.jsx`
- **Defect:** On edit, the form initialized from `initialPost.ogimage` / `.metaDescription` / `.category` / `.keywords`, but the DB stores `thumbnail` / `desc` / `catSlug`. Result: cover image, meta description, category all came up blank.
- **Fix:** Map from the real fields: `catSlug`, `desc`, `thumbnail` (keywords/excerpt were already correct).

### 1.8 `generateMetadata` used a nonexistent field
- **File:** `src/app/blog/[slug]/page.jsx`
- **Defect:** Read `post.description`; the schema has `desc`. Every post rendered with the fallback meta description.
- **Fix:** `post.desc`.

### 1.9 `dateFormat.js` invalid locale + sloppy check
- **File:** `src/utils/dateFormat.js`
- **Defect:** `"en-In"` is not a valid BCP-47 tag; `isNaN(parsedDate)` coerces the Date object.
- **Fix:** `"en-IN"` and `isNaN(parsedDate.getTime())`.

### 1.10 `revalidateTag(slug)` with no matching tagged fetch (dead code)
- **File:** `update/[slug]/route.js`
- **Defect:** Called `revalidateTag(slug)` but no `fetch` anywhere uses `next.tags`; it was a no-op and misleading.
- **Fix:** Removed the call and its import.

### 1.11 Public blog list crashed when the API was unreachable
- **File:** `src/app/blogs/page.jsx`
- **Defect:** `const posts = blogsData.posts` — when the internal fetch failed, `blogsData` was `undefined` → `TypeError`.
- **Fix:** `const posts = blogsData?.posts ?? []`.

### 1.12 Dead code removed
- **Files:** `blogs/page.jsx`, `draft/page.jsx`, `draft/[slug]/page.jsx`
- **Removed:** the entire commented-out hardcoded `blogData` array; unused `Toaster` imports (the layout already mounts `<Toaster/>`); stale `console.log("Received slug:", slug)` in the public get route.

---

## 2. Security issues

### 2.1 Stored XSS in blog content (critical)
- **File:** `src/app/blog/[slug]/page.jsx`
- **Defect:** Quill's HTML was rendered with `dangerouslySetInnerHTML` with **no sanitization** — any admin/author account could inject `<script>`/event handlers that run in every reader's browser.
- **Fix:** `isomorphic-dompurify` — content is sanitized server-side before render: `__html: DOMPurify.sanitize(post?.content || "")`. (New dependency.)

### 2.2 Arbitrary file upload (critical)
- **File:** `src/app/api/upload/route.js`
- **Defect:** Anyone (no session) could POST any file type/size to your Cloudinary account — abuse, storage-cost, and malware hosting vector.
- **Fix:** Requires an authenticated session (401 otherwise); `Content-Type` must start with `image/`; 5 MB size cap; `resource_type: "auto"` retained but only after validation.

### 2.3 Any Google user could publish posts (high)
- **File:** `create/route.js`
- **Defect:** Only a session was required — anyone with a Google account could create posts with `status: "PUBLISHED"` and appear on the public blog.
- **Fix:** Non-admins may create `DRAFT` only. `PUBLISHED` requires `role === "ADMIN"` (403 otherwise). Status validated to the enum.
- **Note:** update (`PUT`) was already admin-gated; this closes the matching hole on create.

### 2.4 Draft editor pages had no auth guard (medium)
- **Files:** `src/app/draft/page.jsx`, `src/app/draft/[slug]/page.jsx`
- **Defect:** Unauthenticated visitors could load the editor UI; only the API rejected the eventual save.
- **Fix:** Client-side guard via `useSession()` — unauthenticated users are redirected to `/sign-in`; the edit page's data fetch waits for `status === "authenticated"`.
- *(Server-side enforcement remains at the API layer, which is the real boundary.)*

### 2.5 Auth adapter mismatch — next-auth v4 + Auth.js v5 adapter (high)
- **Files:** `package.json`, `src/lib/auth.js`
- **Defect:** `@auth/prisma-adapter@2.x` targets Auth.js v5. Under next-auth v4 the adapter contract differs (silent failure modes, wrong user-creation path).
- **Fix:** Replaced with `@next-auth/prisma-adapter@1.0.7`. Verified that next-auth v4 strips the profile `id` before `createUser`, so Google's numeric `sub` never reaches the `@db.ObjectId` primary key.
- **Follow-up (Round 4):** auth fully migrated to Auth.js v5 (`next-auth@5.0.0-beta.32`) + `@auth/prisma-adapter@2.11.3`; `getServerSession`/`getAuthsession` call sites rewritten to v5's `auth()`. Not verified end-to-end (needs live Google round-trip).

### 2.6 Double user-creation path in JWT callback (medium)
- **File:** `src/lib/auth.js`
- **Defect:** `jwt()` both looked up the DB user **and** created one manually if absent — redundant (the adapter creates the user during sign-in) and a duplicate-user race.
- **Fix:** Removed the manual `prisma.user.create` branch. The callback now only embeds `id`/`email`/`image`/`role` from the adapter-created DB row.

### 2.7 Dependency vulnerabilities
- **Files:** `package.json`, `package-lock.json`
- **Actions:**
  - Removed unused `firebase` dependency (it pulled in vulnerable `@grpc/grpc-js`, `@protobufjs/utf8`).
  - `npm audit fix` applied → **prod vulnerabilities 24 → 11**.
  - Remaining 11 require `prisma@7` (breaking major) — deliberately not forced. Track separately.

### 2.8 Raw error message leaked to clients (low-medium)
- **File:** `src/app/api/v1/(blog)/get/route.js`
- **Defect:** 500 responses returned `error.message` (internals: connection strings, query hints).
- **Fix:** Logs the real error server-side; client gets `"Internal Server Error"`.

### 2.9 Status input passed raw to Prisma (low)
- **File:** `update/[slug]/route.js`
- **Defect:** `status` from the request body went straight into `update()` — invalid values caused 500s; inconsistent casing bypassed nothing but was fragile.
- **Fix:** Enum validation (`DRAFT|PUBLISHED|ARCHIVED|DELETED`) + uppercase normalization.

### 2.10 Missing security headers (low-medium)
- **File:** `next.config.mjs`
- **Fix:** Added for all routes: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
- **Not added:** `Content-Security-Policy` — Quill and inline styles need a tuned policy; add deliberately (see improvements doc).

### 2.11 Verified OK / no action needed
- `.env` is gitignored and **not** tracked by git.
- `redirect()` callback returning `/dashboard` prevents open-redirect abuse (keep, but see 3.3 in the improvements doc about sign-out flow).
- Public GET endpoints only expose `PUBLISHED` posts.
- next-auth strips profile `id` before insert (ObjectId-safe) — verified in `node_modules/next-auth/core/lib/callback-handler.js`.

---

## 3. Round 3 — the "Bugs still open" list (all 10 fixed)

### 3.1 Editor image preview missing when editing
- **Files:** `ImageUpload.jsx`, `Editor.jsx`
- **Fix:** `ImageUpload` now accepts `initialImage` and syncs its internal preview with it; Editor passes `ogimage` (initialized from the post's `thumbnail`).

### 3.2 Category (`catSlug`) couldn't be changed on edit
- **Files:** `draft/[slug]/page.jsx`, `update/[slug]/route.js`
- **Fix:** Editor's `category` field is now sent in the PUT body; the PUT handler upserts the category (same logic as create) and writes `catSlug`.

### 3.3 Duplicate slug → bare 500
- **Files:** `create/route.js`, `update/[slug]/route.js`
- **Fix:** create does a pre-check and returns `409 "A post with this slug already exists"`; both routes catch Prisma `P2002` and return 409. Slugs are lowercased/trimmed.

### 3.4 Navbar avatar crashed when `user.image` was null
- **Files:** `Navbar.jsx`
- **Fix:** Falls back to a `<User />` icon in a bordered circle. Also removed the unused `tempUser`, and removed dead `/profile/:name` + "Billing" dropdown links (they 404'd) — replaced with working Dashboard / Your drafts items.

### 3.5 Empty / loading / error states absent
- **Files:** `blogs/page.jsx`, `blogs/loading.jsx` *(removed in Round 4)*, `blog/[slug]/loading.jsx` *(removed in Round 4)*, `app/error.jsx` (new)
- **Fix:** Blog list shows a "No posts yet" empty state; route-level skeleton loaders via `ui/skeleton`; global error boundary with a "Try again" reset.
- **Update (Round 4):** the skeletons were removed — see §4.10.


### 3.6 Landing page email capture was a dead form
- **File:** `page.js`
- **Fix:** Form removed; replaced with a "Get started for free" CTA to `/sign-in`. Removed the invalid `<Link variant>` prop and unused `Image`/`Pencil` imports.

### 3.7 Sidebar admin links 404 + visible to everyone
- **Files:** `app-sidebar.jsx` (now async, role-gated), `posts/page.jsx` (new), `users/page.jsx` (new)
- **Fix:** Admin group renders only when `role === "ADMIN"`; `/search` removed (no such route); dead `<a>` tags swapped for `<Link>`; created real `/posts` (list all posts, edit/view links, status badges) and `/users` (list users with role + post counts) pages, both admin-gated with an "Access denied" screen for non-admins.

### 3.8 Draft workflow inconsistency (orphaned drafts)
- **File:** `update/[slug]/route.js`
- **Fix:** Authorization is now **owner OR admin** (was admin-only). Publishing (`status: PUBLISHED`) still requires ADMIN — non-admins can edit their own drafts but can't push them live. GET (editor load) uses the same rule. Client toasts now surface the server's error message (e.g. "Only admins can publish posts").

### 3.9 Layout/metadata stale
- **Files:** `layout.js`, `globals.css`, `posts/page.jsx`, `users/page.jsx`
- **Fix:** Real title/description with a `%s | GeekCMS` template; removed unused Geist fonts in favor of Poppins (`--font-poppins` wired into Tailwind's `--font-sans`); removed hardcoded `className="dark"` — now uses `next-themes` (`attribute="class"`, `defaultTheme="dark"`, `enableSystem={false}`) with `suppressHydrationWarning`.

### 3.10 Unused `next-cloudinary` + `<img>` in ImageUpload
- **Files:** `package.json`, `ImageUpload.jsx`
- **Fix:** `next-cloudinary` uninstalled (only the `cloudinary` SDK is used); preview `<img>` swapped for `next/image` (Cloudinary host already whitelisted in `next.config.mjs`).

---

## 4. Round 4 — architecture & hardening

### 4.1 Input validation (zod)
- **Files:** `src/lib/validators.js` (new), `create/route.js`, `update/[slug]/route.js`
- **Fix:** `postCreateSchema` / `postUpdateSchema` — trimmed strings, max lengths, slug regex (`^[a-z0-9]+(-[a-z0-9]+)*$`), status enum (uppercased, 400 otherwise), URL-or-empty for `ogimage`. Routes return 400 with the first issue message; malformed JSON also 400.

### 4.2 No pagination / no caching strategy
- **Files:** `src/lib/posts.js` (new), `blogs/page.jsx`, `blog/[slug]/page.jsx`, `create/route.js`, `update/[slug]/route.js`
- **Fix:** `unstable_cache` queries tagged `posts` (60s revalidate): `getPublishedPosts(page)` (skip/take 9/page, plus `count`) and `getPublishedPost(slug)`. `/blogs` reads `?page=` searchParam; out-of-range → `notFound()`; pagination nav rendered when `totalPages > 1`. `create`/`update` call `revalidateTag("posts", "max")` after the write. Public `GET /api/v1/get` capped at 50 rows.

### 4.3 Blog list edge cases → 404
- **Files:** `blogs/page.jsx` — `currentPage > totalPages` → `notFound()`; non-numeric/`< 1` page params clamp to 1 (no crash).

### 4.4 Auth.js v5 migration (next-auth v4 → v5)
- **Files:** `src/lib/auth.js`, `api/auth/[...nextauth]/route.js`, all 9 files importing `getAuthsession`/`getServerSession`
- **Fix:** `next-auth@5.0.0-beta.32` + `@auth/prisma-adapter@2.11.3`. `auth()` (RSC/server) replaces `getServerSession`/`getAuthsession`; route handlers export `{ GET, POST } = handlers`; `useSession`/`SessionProvider`/`signIn`/`signOut` from `next-auth/react` unchanged. JWT/session callbacks unchanged in behavior.
- **Caveats:** v5 tagged **beta** upstream; `AUTH_SECRET` is canonical (`NEXTAUTH_SECRET` still honored as fallback); the Google round-trip was **not** re-tested live — verify sign-in after deploy.

### 4.5 CSRF — origin check on mutations
- **Files:** `src/utils/sameOrigin.js` (new), `create/route.js`, `update/[slug]/route.js`, `upload/route.js`
- **Fix:** Requests with `Sec-Fetch-Site` not in {same-origin, same-site, none} → 403; `Origin` host mismatch against `x-forwarded-host`/`host` → 403. SameSite=Lax cookies remain primary defense.

### 4.6 Rate limiting (in-memory sliding window)
- **Files:** `src/utils/rateLimit.js` (new), `create` (10/min), `update` (30/min), `upload` (20/min)
- **Fix:** Per-IP (via `x-forwarded-for`) fixed-window counter; 429 + `Retry-After`. **Caveat:** per-instance — swap the Map for Redis when running multi-instance/serverless.

### 4.7 Content-Security-Policy
- **Files:** `next.config.mjs`
- **Fix:** `default-src 'self'`; `script-src 'self' 'unsafe-inline'` (+`'unsafe-eval'` dev only) — inline still required by Next hydration payloads & Quill; `img-src 'self' data: blob: res.cloudinary.com lh3.googleusercontent.com`; `frame-ancestors 'none'`; `object-src 'none'`; `base-uri 'self'`; `form-action 'self'`. Remaining hardening: nonce-based CSP to drop `'unsafe-inline'`.

### 4.8 Structured logging
- **Files:** `src/lib/logger.js` (new) — JSON `info`/`warn`/`error` with ISO timestamp and serialized errors; replaced every `console.*` in all API routes. External monitoring (Sentry/OTel) intentionally left out (needs DSN).

### 4.9 `relationMode = "prisma"` — assessed, kept
- **Files:** `prisma/schema.prisma` (unchanged)
- MongoDB has no FK constraints; `relationMode = "prisma"` is required and emulates relations client-side. Invalid `authorId`/`catSlug` writes are rejected at the Prisma layer, not the DB layer; raw Mongo writes bypass it. The only real fix is Postgres (`foreignKeys`). Accepted and documented.

### 4.10 `loading.jsx` skeletons masked DB failures (removed)
- **Files:** deleted `blogs/loading.jsx`, `blog/[slug]/loading.jsx`
- **Defect:** the suspense boundary from `loading.jsx` flushed the shell with HTTP 200 **before** the page's Prisma query ran — so when MongoDB was unreachable, `/blogs` returned 200 + the error UI (a soft failure invisible to monitoring). Without the boundary, the same failure returns 500, which is the honest signal.
- **Fix:** skeletons removed; `app/error.jsx` remains the error UI. Trade-off: no instant skeleton on first paint; acceptable because list/post queries are `unstable_cache`-cached (60s) and render fast.
- **Also fixed:** `trustHost: true` in the NextAuth config (Auth.js v5 requires explicit host trust outside Vercel/localhost defaults — without it, `auth()` throws `UntrustedHost`).

### 4.11 Verification notes (Round 4 smoke test)
- `next start` on a test port: `/` → 200, `/nonexistent` → 404, `/posts` → 200 (access-denied; no DB needed).
- **MongoDB unreachable from this machine** — SRV DNS for `geekcmscluster.sh11dif.mongodb.net` fails (ENOTFOUND). Consequences: `/blogs`, `/blog/[slug]`, `/api/v1/get` correctly return 500; `/blogs?page=999` cannot be exercised until the DB is reachable — the out-of-range → `notFound()` path is implemented but NOT runtime-verified. In-page `notFound()` reports the 404 UI with a 200 status once streaming has begun (Next.js streaming behavior); routing-level 404s (`/nonexistent`) return proper 404.
- The Google OAuth round-trip remains **unverified** after the v5 migration.

---

## 5. Round 5 — Auth/product + DX/repo

### 5.1 Email/password auth added alongside Google
- **Files:** `src/lib/password.js` (new, scrypt hash/verify), `api/register/route.js` (new, zod-validated, rate-limited, same-origin), `lib/auth.js` (Credentials provider), `sign-in/page.jsx` (tabs: Google | email, with create-account mode)
- Registration hashes with scrypt (`crypto`), no new runtime deps. Sign-in uses `signIn("credentials", { redirect: false })` with error toasts.

### 5.2 Admin bootstrap path
- **Files:** `prisma/seed.mjs` (new, raw MongoDB driver — upserts FIRST_ADMIN_EMAIL as ADMIN), `lib/auth.js` (jwt callback promotes FIRST_ADMIN_EMAIL → ADMIN on sign-in), `api/register/route.js` (same promotion on registration), `.env.example`
- Manual MongoDB role flip remains as documented fallback.

### 5.3 Role granularity: USER / AUTHOR / ADMIN
- **Files:** `schema.prisma` (enum), `src/utils/canPublish.js` (new), `create/route.js`, `update/[slug]/route.js`
- USER: drafts own posts, cannot publish. AUTHOR: can publish. ADMIN: everything incl. `/posts`,`/users`. `isAdmin()` remains ADMIN-only by design.
- **Requires `npm run db:push`** to add the AUTHOR enum value to the database.

### 5.4 Session/VerificationToken models removed (JWT strategy)
- **Files:** `schema.prisma`
- Both models were unused with JWT sessions. Removing them means the DB no longer carries dead collections after `db push` (will prompt for `--accept-data-loss`). If an email/magic-link provider is added later, restore `VerificationToken`.

### 5.5 Redirect callback honors internal URLs
- **Files:** `lib/auth.js` — internal paths and same-origin absolute URLs redirect as requested; anything else → `/dashboard`. Sign-out lands on `/sign-in` as configured.

### 5.6 Tooling: tests, lint, format, typecheck
- **Files:** `vitest.config.mjs`, `tests/*.test.js` (33 tests, 6 files — slug/isAdmin/canPublish/dateFormat/password/rateLimit/validators), `eslint.config.mjs` (flat, `eslint-config-next/core-web-vitals`, 0 errors/warnings after fixing hook violations in Editor/ImageUpload/use-mobile/sidebar), `.prettierrc.json` + `.prettierignore`, `tsconfig.json`, `jsconfig.json` (removed)
- `npm run test` (vitest), `npm run lint`, `npm run typecheck`, `npm run format` / `format:check`.

### 5.7 Generated Prisma client untracked; postinstall added
- **Files:** `.gitignore` (`/src/generated/`), `src/generated/*` (`git rm -r --cached`), `package.json` (`postinstall: prisma generate`)
- Note: on this machine, `prisma generate` initially failed with `EPERM` replacing `query_engine-windows.dll.node` (Windows + a process holding the file or a transient lock; manual rename worked). Workaround: regenerate into a fresh directory. Linux/macOS CI is unaffected.
- **Action for you:** none — fresh clones now regenerate the client via postinstall.

### 5.8 Env docs, db scripts, seed
- **Files:** `.env.example` (all vars documented), `package.json` scripts: `db:generate`, `db:push`, `db:seed`, `postinstall`. README updated (auth v5, scripts table).
- **MongoDB note:** Prisma Migrate does not apply to MongoDB — `db push` (not `migrate`) is the correct tool; document accordingly.

### 5.9 CI
- **Files:** `.github/workflows/ci.yml` — checkout, setup-node 20 + npm cache, `npm ci` (runs postinstall → prisma generate), lint, typecheck, test, build.

### 5.10 SEO: sitemap/robots/OG
- **Files:** `app/sitemap.js` (revalidate 3600, static routes + PUBLISHED posts, DB-failure → static-only), `app/robots.js` (disallow draft/dashboard/admin/api), `app/layout.js` (openGraph + twitter), `blog/[slug]` (article OG + publishedTime), `NEXT_PUBLIC_SITE_URL` env.

### 5.11 Prisma 7 attempted — blocked by MongoDB
- **Findings:** Prisma 7 dropped MongoDB (docs: "use v6.19 for MongoDB"; no `@prisma/adapter-mongodb`; the Rust-free client ships no Mongo query compiler). Upgrade fully reverted to `prisma@6.19.3`; `schema.prisma` unchanged from v6 form.
- **Also:** `next` bumped `16.1.6` → `16.4.6` (fixes critical request-smuggling advisory + sharp/postcss chain). **Prod vulns: 43 → 5** (remaining: prisma `deepmerge-ts` ×1 via `@prisma/config`, `quill@2.0.3` XSS in HTML-export path — not exploitable here since output is DOMPurify-sanitized; fix would be breaking).

### 5.12 Verification (Round 5)
- `npm run build` (next 16.4.6) passes; `npm run lint` clean; `npm run typecheck` clean; `npm test` 33/33; `npm run format:check` clean.
- `next start` smoke: `/` 200, `/sign-in` 200, `/nonexistent` 404, `/sitemap.xml` + `/robots.txt` 200, `/dashboard` 200, `/blogs` 500 (DB unreachable from this machine — expected, see §4.11).
- **Not verified:** Google OAuth and credentials sign-in round-trips; AUTHOR-role publishing flow; `prisma db push` against the real DB (unreachable, ENOTFOUND). **You must run `npm run db:push -- --accept-data-loss` and test sign-in/roles on a reachable DB before deploying.**

---

## 6. Round 6 — remaining roadmap items (7–18)

### 6.1 Prisma/deepmerge-ts advisory cleared; Prisma 7 not possible
- `deepmerge-ts` forced to `^8.0.2` via npm `overrides` (used only by Prisma CLI `@prisma/config`; `prisma generate` verified working).
- **Prod vulns: 5 → 0 fixable remaining**; `quill@2.0.3` XSS remains (no fixed release exists; output is DOMPurify-sanitized on render).
- Prisma 7 attempt (Round 5) stands: MongoDB unsupported; reverted to v6.19.3. Real path documented in `doc/postgres-migration.md`.

### 6.2 E2E tests (Playwright)
- **Files:** `playwright.config.mjs`, `e2e/smoke.spec.js` (8 tests: landing, sign-in page both tabs, 404, robots.txt, sitemap.xml, register 400, upload 401, create 401)
- Run via `npm run test:e2e` (builds first, then serves on port 3109). Wired into CI (`.github/workflows/ci.yml` installs chromium + runs them).
- **Env quirk:** Playwright's `chrome-headless-shell` fails to spawn in this sandbox ("spawn UNKNOWN"); config uses `channel: "chromium"` instead, which works.

### 6.3 Nonce-based CSP
- **Files:** `src/proxy.js` (new — Next 16 renamed middleware → proxy), `next.config.mjs` (static CSP removed, other headers kept), `src/app/layout.js` (reads `x-nonce` → passes to `next-themes`)
- Per-request 128-bit nonce; `script-src 'self' 'nonce-…' 'strict-dynamic'` (no more `'unsafe-inline'` for scripts); `style-src` still `'unsafe-inline'` (Quill/next-themes need it). **Verified:** curl shows matching nonce in CSP header + all 17 framework scripts; E2E suite passes; dev mode gets `ws:`/`unsafe-eval` automatically.

### 6.4 Rate limiting → Upstash Redis REST (with memory fallback)
- **Files:** `src/utils/rateLimit.js` (now async), call sites in `register`/`create`/`update`/`upload`, `tests/rateLimit.test.js`
- Set `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` → fixed-window INCR/EXPIRE via Upstash REST (no new deps, serverless-safe). Unset → in-memory limiter (local dev). Fails open (logged) if Redis errors.

### 6.5 Post status state machine
- **Files:** `src/lib/postStatus.js` (new), `tests/postStatus.test.js`, `update/[slug]/route.js`
- Legal transitions enforced: DRAFT↔PUBLISHED→ARCHIVED/DELETED etc.; `DELETED` can only return to `DRAFT`. Illegal → 400 `Invalid status transition from X to Y`.

### 6.6 Post status UI in admin (delete/restore/publish/archive/unpublish)
- **Files:** `src/components/PostActions.jsx` (new), `posts/page.jsx`
- Per-row action buttons mirror the server state machine; actions call `PUT /api/v1/update/[slug]` then `router.refresh()`. USER role sees 403 toast for publish (expected), ADMIN/AUTHOR act freely.

### 6.7 Category management (UI + API + cascade rename)
- **Files:** `app/categories/page.jsx` (new, admin-gated), `components/CategoryRow.jsx` (new), `api/v1/(blog)/categories/[slug]/route.js` (new PUT/DELETE), sidebar entry, `robots.txt` disallow
- Inline edit title/slug (slug rename cascades `Post.catSlug` for all referencing posts, 409 on collision); DELETE blocked with 409 while posts reference the category.

### 6.8 Tag chips in editor
- **Files:** `src/components/Editor.jsx` — keywords text input replaced with chip widget (Enter/comma to add, × or Backspace to remove, serialized as comma-separated string to `keywords`).

### 6.9 Draft autosave (edit mode only)
- **Files:** `Editor.jsx` (`onAutosave` prop + debounced 2s effect over `watch()`), `draft/[slug]/page.jsx`
- Autosaves existing posts 2s after the last change; shows `Saving.../Saved/Autosave failed`; hidden entirely on the create page (no post exists yet).

### 6.10 Slug editor UI
- **Files:** `Editor.jsx` — slug field below the title: auto-derived from title until the user overrides it; manual input is sanitized through `generateSlug` live; server-side zod regex remains the backstop.

### 6.11 `NEXT_PUBLIC_SITE_URL` production hardening
- **Files:** `src/lib/site.js` (new), `sitemap.js`, `robots.js`
- Central `siteUrl()` with fallback chain `NEXT_PUBLIC_SITE_URL → AUTH_URL → VERCEL_URL → localhost`; warns (via structured logger) in production when unset.

### 6.12 Observability — optional Sentry (DSN-gated)
- **Files:** `src/instrumentation.js` (server, includes `onRequestError`), `src/instrumentation-client.js` (browser), `.env.example`
- No-ops without `SENTRY_DSN`/`NEXT_PUBLIC_SENTRY_DSN`; never imported otherwise. `tracesSampleRate` configurable via `SENTRY_TRACES_SAMPLE_RATE`. Existing structured logger unchanged; Sentry captures unhandled server/client errors when configured.

### 6.13 Cloudinary asset cleanup on thumbnail replacement
- **Files:** `src/lib/cloudinaryAssets.js` (new: `cloudinaryPublicIdFromUrl`, `deleteCloudinaryImage`), `tests/cloudinaryAssets.test.js`, `update/[slug]/route.js`
- After a successful update, if the post's stored thumbnail was a Cloudinary URL and it differs from the incoming one, the old asset is destroyed (`resource_type: image`). Never fails the request (warn-log on error). The update route also no longer wipes `thumbnail` when `ogimage` is simply absent from the body (partial-update safety).

### 6.14 CI: Prettier gate
- **Files:** `.github/workflows/ci.yml` — `npm run format:check` now runs after lint (before typecheck/test/build/e2e).

### 6.15 Postgres migration guide
- **Files:** `doc/postgres-migration.md` — env, schema diff, `migrate dev`, data-export plan, FK/session benefits, verification checklist, rollback. Not executed (needs a Postgres instance).

### 6.16 Verification (Round 6)
- build ✓ (next 16.4.6), lint ✓ 0 problems, typecheck ✓, unit 33/33 ✓, E2E 8/8 ✓ (port 3109), format:check ✓
- CSP header + matching script nonces verified via curl; 404 on unknown route via E2E; robots/sitemap verified.
- **Still not runtime-verified:** anything touching the real DB (MongoDB cluster unreachable from this machine).
