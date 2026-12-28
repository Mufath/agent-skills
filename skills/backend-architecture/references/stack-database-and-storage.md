# Stack Selection, Databases, Storage & Caching

## 1. Runtime & Hosting Selection Matrix

Match execution model to workload physics, cold-start tolerance, and ops capacity:

| Runtime Model | Best For | Watch Out For |
| :--- | :--- | :--- |
| **Edge / Serverless Workers** (Cloudflare Workers, Deno Deploy, Vercel Edge) | Global low-latency APIs, single-origin static + API, moderate JSON workloads, cost-efficient idle | Strict CPU/memory caps, no raw TCP/local disk, limited Node native addons, short request lifetimes |
| **Managed Containers / PaaS** (Fly.io, Railway, Render, Cloud Run, App Runner) | Full Node/Python/Go runtimes, long-lived tasks, WebSockets, heavy binaries (FFmpeg/Puppeteer), Postgres connections | Cold starts on scale-to-zero, connection pool sizing (`pgbouncer` / Prisma Accelerate), idle cost |
| **Traditional VPS** (Docker Compose + Caddy/Nginx) | Predictable flat pricing, full control, colocated background workers, SQLite WAL or Postgres on NVMe | You own OS patching, TLS automation, disk monitoring, backups, and zero-downtime deploy scripts |

## 2. Database Selection Matrix

Start with **relational (SQL)** unless the data model genuinely fights tabular structure:

| Engine | Choose When | Avoid / Caveats |
| :--- | :--- | :--- |
| **SQLite / Edge SQLite (D1, Turso, Litestream)** | Read-heavy web apps, modest write concurrency, embedded/edge simplicity, single-region or per-tenant DBs | Very high concurrent multi-writer contention; heavy analytical OLAP aggregations on hot path |
| **PostgreSQL** *(most versatile default)* | Transactional SaaS, rich indexing (GIN/GiST/partial/JSONB), `SELECT FOR UPDATE`, complex joins, PostGIS/pgvector | Needs proper connection pooling in serverless environments |
| **MySQL / MariaDB** | Existing LAMP/Laravel ecosystems, strong replication tooling, standard OLTP | Subtle JSON/transactional DDL quirks vs. Postgres |
| **Document DB (MongoDB / Firestore)** | Truly schema-variable documents, real-time client sync subscriptions (Firestore), hierarchical self-contained aggregates | Complex relational joins, multi-entity financial consistency (easy to create accidental duplication/drift) |
| **Redis / Valkey / KV** | Ephemeral cache, rate-limit counters, distributed locks, sessions, pub/sub, queue backing | **Never** treat volatile cache as the sole source of truth for durable business records |
| **Search Engine (Meilisearch / Typesense / ES)** | Typo-tolerant full-text search, faceted filtering across tens of thousands+ records | Sync complexity; for small catalogs, Postgres FTS or SQLite FTS5 is plenty |

## 3. Binary & Media Storage Rules

- **Never store images, PDFs, or videos as BLOBs inside the primary OLTP database.** Keep metadata (`key`, `url`, `mime`, `size_bytes`, `owner_id`, `status`) in SQL and store bytes in object storage (**S3 / Cloudflare R2 / GCS**) or a media CDN (**Cloudinary**).
- Prefer **direct signed uploads** (backend issues short-lived upload signature/presigned URL -> client uploads straight to storage -> backend verifies ownership, MIME/size, and exact object key on commit).
- Track orphaned uploads (`pending` / unreferenced keys older than 24h) and sweep them via scheduled cleanup so abandoned forms do not leak storage costs.
- Distinguish **public assets** (long immutable cache headers + versioned keys) from **private files** (short-lived signed download URLs gated by AuthZ checks).

## 4. Relational Schema & Indexing Fundamentals

1. **Index for real query shapes:** composite index column order follows **equality filters first, then range/sort columns** (`(status, created_at DESC)` serves `WHERE status = ? ORDER BY created_at DESC`).
2. **Use partial indexes** where supported (Postgres, SQLite) to keep active-row lookups tiny and enforce uniqueness only on live records (e.g., `WHERE deleted_at IS NULL` or `WHERE status = 'pending'`).
3. **Avoid unindexed foreign keys** on tables subject to parent deletes or `JOIN`s.
4. **Normalize writes, selectively denormalize reads:** keep canonical records normalized (3NF) to prevent update anomalies; add explicit summary counters or snapshot tables only when measured queries justify the sync cost.
5. **Store timestamps consistently in UTC** (ISO 8601 or integer epoch ms) and convert to local time zones (e.g., `Asia/Jakarta`) only at formatting/calendar boundaries.
6. **Store money as integer minor units** (`amount_cents` / `amount_idr` integer), **never** IEEE 754 floats (`0.1 + 0.2 !== 0.3`). Always pair amounts with an explicit currency column if multi-currency is possible.
7. **Always test query plans (`EXPLAIN` / `EXPLAIN ANALYZE`)** on slow list endpoints before guessing optimizations.

## 5. Caching Strategy & Invalidation

Only add caching after verifying a query or endpoint is actually expensive or heavily repeated:

| Layer | Best Use | Key Caution |
| :--- | :--- | :--- |
| **HTTP / CDN / Edge Cache** | Public GET responses (`stats`, catalog, landing data) with `Cache-Control` + `stale-while-revalidate` | **Never** emit `Set-Cookie` or store per-user private data in shared caches |
| **Application Cache (Redis/KV)** | Expensive derived aggregates, hot config, session lookups, rate limits | Always set an explicit **TTL**; guard against cache stampedes (single-flight/lock or jittered TTL) |
| **Client Cache (TanStack Query / SWR)** | UI responsiveness and deduping identical fetches per session | Treat client cache as UX convenience, never an authorization source |

Invalidation patterns:
- **Explicit purge on write** for low-volume, high-visibility aggregates (public stats after admin approval).
- **Short TTL + `stale-while-revalidate`** when minor staleness (10-60s) is acceptable and avoids complex invalidation graphs.
- **Versioned cache keys** (`feed:v2:<id>`) when deploying incompatible payload shapes so old and new app versions never corrupt each other.

## 6. Zero-Downtime Schema Migrations (Expand-and-Contract)

In production, old and new application code briefly run side-by-side during deploys. Never make destructive schema edits in one shot:

1. **Expand:** add new nullable column/table (or with safe default); create indexes non-blockingly where supported (`CREATE INDEX CONCURRENTLY` in Postgres).
2. **Dual-write / Backfill:** deploy code writing both old and new columns while reading safely; backfill historical rows in small idempotent batches.
3. **Switch reads:** verify data parity, then switch reads to the new column/table.
4. **Contract:** in a later deploy once zero old instances remain, remove old column reads/writes and finally drop the deprecated column.

Additional migration rules:
- Treat committed migration files as **immutable** once applied outside local dev; fix mistakes with a new forward migration.
- Deduplicate legacy rows **inside** a migration right before adding a `UNIQUE` index so deploys do not fail on existing dirty data.
- Test every migration against realistic seed data and check whether rollback or forward-fix is planned.
