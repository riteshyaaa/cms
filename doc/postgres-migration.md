# Migration Guide: MongoDB → PostgreSQL

**Status:** Not executed — requires a reachable Postgres instance. This is the
supported path, not a recipe guaranteed untouched; treat it as a checklist and
test on a staging database before touching production.

## Why you'd do this

| Limitation on MongoDB | After moving to Postgres |
| --- | --- |
| `relationMode = "prisma"` emulates FKs client-side; raw writes bypass them | DB-enforced foreign keys, cascades, uniqueness |
| No Prisma **Migrate** (`db push` only) | `migrate dev` / `migrate deploy` with versioned history |
| No Mongo query compiler in Prisma 7 (stays on Prisma 6) | Prisma 7 (and 8) support PostgreSQL |
| `Session` table unused (JWT-only) | Option to switch to DB sessions |

## Prerequisites

- Postgres 14+ (any provider: Neon, Supabase, RDS, Cloud SQL, self-hosted)
- Fresh `DATABASE_URL="postgresql://user:pass@host:5432/geekcms"` (can be same name)

## Steps

### 1. Install drivers

```bash
npm install pg
```

(Prisma 6 uses the built-in `pg` wire protocol via `@prisma/client` — no custom adapter needed.)

### 2. Schema changes (`prisma/schema.prisma`)

```diff
 datasource db {
-  provider = "mongodb"
+  provider = "postgresql"
   url      = env("DATABASE_URL")
-
-  relationMode = "prisma"
 }
```

And every model needs to move off Mongo-isms:

```diff
 model User {
-  id    String @id @default(auto()) @map("_id") @db.ObjectId
+  id    Int    @id @default(autoincrement())
```

…and `@db.ObjectId` attributes removed everywhere (Post-relation doc: Prisma computes
foreign keys from scalar fields; keep the field names identical, e.g. `authorId Int`).

Enumerations (`Role`, `PostStatus`) become native Postgres enums — keep the same
values (`USER`, `AUTHOR`, `ADMIN`, `DRAFT`, `PUBLISHED`, `DELETED`, `ARCHIVED`).

### 3. Regenerate + push

```bash
npm run db:generate
npx prisma migrate dev --name init
```

`migrate dev` creates the migration history — impossible on MongoDB today, one of the main wins.

### 4. Data migration

Export Mongo → import Postgres. There is no supported one-command tool. Practical approach:

1. `mongodump` both databases side by side (or read via the Mongo driver).
2. Write a one-off Node script that reads all `User`/`Category`/`Post`/`Account`
   documents from Mongo and inserts them into Postgres **in dependency order**
   (User → Category → Post; Account after User).
3. Map `_id` ObjectId → integer id: maintain a `Map<mongoObjectId, pgId>` and rewrite
   `authorId`/`catSlug` references. `slug` values can stay as-is.
4. Keep `passwordHash` as-is — hashes are portable.
5. Verify counts: `User`, `Post`, `Category` row counts match; `$sample` a few posts
   and compare rendered pages.

### 5. App changes

- `src/generated/` output unchanged (`prisma-client` generator).
- `src/lib/prisma.js` — nothing to change.
- Remove `relationMode = "prisma"` caveats from docs; FKs are now real.
- `Post.catSlug → Category.slug` becomes a real FK — decide on delete behavior
  (`onDelete: Restrict` recommended) and update the category DELETE route if desired.
- JWT sessions still work; DB sessions now possible (`session: { strategy: "database" }` +
  restore `Session` model + adapter session management) — only if you want per-request
  session lookup (revocable sessions at the cost of a DB read per request).

### 6. Verify

- `npm run db:push` is never used again — use `npx prisma migrate deploy` in CI/prod.
- `npm run build` passes; `npm run test` and `npm run test:e2e` pass.
- Spot-check: sign-in flow, create/publish/edit/delete a post, category rename cascade,
  sitemap renders posts, image uploads still store Cloudinary URLs.
- Optional afterwards: Prisma 7 (MongoDB support arrives in a future release; SQL DBs are
  already supported) — `npm install prisma@7 @prisma/client@7` + `url` moved to
  `prisma.config.ts` (already structured for this).

## Rollback plan

Keep the Mongo cluster until Postgres runs clean in production for a full release cycle.
The migration script is idempotent-ish (upsert by email/slug), so re-runs are safe.
