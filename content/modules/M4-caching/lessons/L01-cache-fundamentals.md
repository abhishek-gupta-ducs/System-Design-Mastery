---
id: M4-L01
title: Cache Fundamentals
module: M4-caching
clips: ["24-cache"]
---

# Cache Fundamentals

## Learning goals

- Explain what a cache is and which latency or load problems it solves.
- Define cache hit, cache miss, and TTL, and explain why a cache must stay much smaller than the database.
- Place caches in a typical request path (client, CDN, app, database).
- Name the main costs: staleness, memory, complexity, and failure modes.
- Decide when caching is worth it versus optimizing the source of truth.

## Core concepts

A **cache** stores a copy of data closer to where it is read so future reads are faster and cheaper. The canonical store (database, object store, upstream API) remains the source of truth. The cache is an **optimization** you can afford to lose.

```mermaid
flowchart LR
  Client --> CDN[CDN / edge]
  CDN --> API[App servers]
  API --> L1[In-process cache]
  L1 --> Redis[(Redis / Memcached)]
  Redis --> DB[(Primary DB)]
```

**Hit**: key found, so return cached value (low latency). **Miss**: not found, so load from backing store and optionally populate cache. **Hit ratio** = hits / (hits + misses), and it drives ROI.

**TTL (time to live)**: how long an entry may stay in the cache, i.e. after how much time it expires. Caches usually store data as **key → value** pairs, with a TTL attached to each entry. Expired entries are removed so there is room for fresher data.

```mermaid
flowchart LR
  FE[Frontend] --> BE[Backend]
  BE -->|1. lookup key| C[(Cache)]
  C -->|hit: fast| BE
  BE -->|2. miss: fetch| DB[(Database)]
  DB -->|slower| BE
```

The video names three places a cache can live:

- **Client-side cache**: on the user's browser or mobile app.
- **Server-side cache**: in or next to the backend (e.g. Redis).
- **Database cache**: the database's own internal caching of frequently requested data, so popular reads skip the tables.

Caches sit at every layer:

| Layer | Typical role | TTL / scope |
|-------|----------------|-------------|
| Browser | Static assets, API responses | Minutes to days |
| CDN | Images, JS, regional APIs | Configurable |
| Application (Redis) | Hot keys, session, rate limits | Seconds to hours |
| DB buffer pool | Recently read pages | Managed by engine |

**Temporal locality**: recent data is likely read again (feeds, profiles). **Spatial locality**: related keys are read together (batch warming). Caching helps when access is **skewed**: a small fraction of keys dominate traffic (power law).

**Consistency note:** Unless coordinated with writes, cached data can be **stale**. That is acceptable when the product allows it (product catalog, trending list) and unacceptable when it is not (account balance without careful design).

### Why not put the whole database in the cache?

The cache is deliberately **much smaller than the database**: it holds only frequently used data, so its contents must be **refreshed** as popularity changes. The video's example: today the homepage campaign pushes a "Mastering Java" course, and tomorrow the focus moves to AI, so the cached Java content should give way to AI content.

> **Note on the video's reasoning:** the video says a cache holding the entire database would be slow because "it is easier to find something in a limited space." In practice, key-value caches use hash lookups that stay roughly O(1) regardless of size. The real reasons not to cache everything are **cost** (RAM is far more expensive than disk), **volatility** (memory is lost on restart), and **consistency** (every cached copy can go stale and must be invalidated). The conclusion (keep the cache small and focused on hot data) is still right.

## From the video: the course homepage

The instructor's motivating example is a course site's homepage that shows popular courses. Each course card pulls from **four resources**: a thumbnail from the CDN (static files), the name from a `courses` table, region/currency-specific price and discounted price from a `prices` table, and highlighted sections from a `course_info` table.

- 6 courses × 4 resources = **24 backend/DB lookups per homepage view**.
- At 10,000 daily users, the same unchanging data is fetched over and over, adding latency that hurts the business.
- Since the homepage courses are effectively static, fetch them once and keep them in a cache (backend, frontend, or both), and later visits read from the cache instead of the database.

## Worked example

A product detail page loads `product:42` on every view: 10k RPS, 5 ms DB read per miss. Without cache, the DB sees 10k read QPS on one hot row. Add Redis with 60s TTL and 95% hit ratio: ~500 DB reads/s for that key, p99 API latency drops from "always DB" to "usually sub-ms Redis."

Trade-off: if price changes, some users may see old price for up to 60s unless you **invalidate** or shorten TTL on update.

## Trade-offs

| Benefit | Cost |
|---------|------|
| Lower latency and DB load | Stale reads, invalidation design |
| Absorbs traffic spikes | Another system to operate (Redis cluster, memory) |
| Cheaper read scaling | Memory limits, and eviction behavior matters |
| Simpler hot-path code (sometimes) | Debugging "why did user X see Y?" is harder |

Do **not** cache everything: large cold objects waste RAM, highly mutable data fights TTL, and strongly consistent reads need strategy, not "default 5 minutes."

## In interviews / at work

Interviewers often ask where you would cache in a design (feed, URL shortener, rate limiter). State **what** you cache (key shape, value size), **where** (CDN vs app vs DB), **TTL or invalidation**, and **consistency** tolerance. In production, monitor hit ratio, evictions, memory, and p99 latency on miss paths.

## Key takeaways

- Caches trade **freshness** for **speed and scale**. They are optional replicas, not replacements for the DB.
- Placement matters: edge for static/geo, Redis for shared hot keys, in-process for ultra-hot per-instance data (with care).
- Skewed read patterns make caching effective, but uniform random access often does not.
- Always plan the **miss path**, because it must stay healthy under load.
- Know the vocabulary: cache hit, cache miss, TTL, key-value storage, and client-side vs server-side vs database cache.