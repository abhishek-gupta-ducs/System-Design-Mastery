---
id: M4-L02
title: Cache Strategies
module: M4-caching
clips: ["25-cache-strategies"]
---

# Cache Strategies

## Learning goals

- Compare cache-aside, read-through, write-through, write-around, and write-back (write-behind).
- Recall the video's examples: stock prices (write-through), Twitter/X tweets (write-around), Swiggy/Zomato order status (write-back).
- Match a strategy to consistency needs and who owns cache logic (app vs client library).
- Spot failure modes: torn reads, lost writes, and double-write ordering.
- Choose a default for interviews: usually **cache-aside** with explicit invalidation.

## Core concepts

Who updates the cache on read and write defines the **pattern**:

```mermaid
sequenceDiagram
  participant App
  participant Cache
  participant DB
  Note over App,DB: Cache-aside (lazy population)
  App->>Cache: GET key
  alt miss
    Cache-->>App: miss
    App->>DB: read
    DB-->>App: row
    App->>Cache: SET key
  else hit
    Cache-->>App: value
  end
```

### Cache-aside (lazy loading)

Application manages cache. On read: try cache → on miss, read DB → set cache. On write: **update DB first**, then delete or update cache (delete is often safer). Most common in production, and you control key design and invalidation.

### Read-through

Cache library sits in front of DB. On miss, **cache** loads from DB and stores. The app only talks to cache. Simpler app code, and loader logic lives in cache layer. Still need write path policy.

```mermaid
sequenceDiagram
  participant BE as Backend
  participant C as Cache
  participant DB
  Note over BE,DB: Read-through miss
  BE->>C: GET key
  C->>DB: load on miss
  DB-->>C: row
  C-->>BE: value (now cached)
```

Only data that users actually read ends up in the cache. The video's point: something written but never read (an order record nobody views again) never occupies cache space. The miss adds an extra hop, so misses are slower than hits.

### Write-through

Every write goes to **cache and DB** synchronously before ack. Stronger consistency between cache and DB for that key, but higher write latency. Good when reads must see writes immediately from cache. The video's example is **stock prices**, where users must always see the latest value.

### Write-around

Writes go **straight to the DB**, bypassing the cache, while reads go through the cache and populate it on a miss. The cache is never filled with data that may never be read. The video's example is **Twitter/X**: millions of tweets are created, but a tweet's importance is decided **when it is read**, not when it is written, so only tweets people actually view get cached. Trade-off: the first read after a write is always a miss.

### Write-back (write-behind)

Write to cache first. The DB update is **asynchronous** (batched). Lowest write latency, risk of **data loss** if cache fails before flush, and complexity on crash recovery. Used when write volume is huge and brief inconsistency is tolerable. The video's example is **food delivery (Swiggy/Zomato) order status**, which changes rapidly. Status updates land in the cache (and customers read them from there) while the DB is updated in the background. The video frames this as trading **consistency for speed**.

| Pattern | Read path | Write path | Consistency | Complexity |
|---------|-----------|------------|-------------|------------|
| Cache-aside | App fills on miss | App updates DB + inval cache | Tunable | App owns logic |
| Read-through | Cache loads on miss | Varies | Tunable | Cache plugin |
| Write-through | From cache | Sync to both | Stronger | Medium |
| Write-around | From cache, fill on miss | DB only, cache skipped | First read after write misses | Low |
| Write-back | From cache | Async to DB | Weaker | High |

### From the video: naming and a correction

The instructor uses acronyms: **RTC** (read-through cache), **WTC** (write-through cache), **WAC** (write-around cache) and **WBC** (write-back cache). He does not cover cache-aside by name. It is included here because it is the most common production pattern.

> **Note:** the video calls write-around "a combination of RTC and WTC." That is not quite right: write-around **skips** the cache on writes, which is the opposite of write-through. More precisely, write-around is a **write policy** that is usually paired with a read-through (or cache-aside) read path. Read strategies and write strategies are independent choices you combine.

## Worked example

User profile service: reads 100:1 vs writes. **Cache-aside** with Redis key `user:{id}`, TTL 10 minutes, on profile update `DEL user:{id}` after DB commit. Reads stay fast, and after edit, next read repopulates fresh data.

If the business requires **no stale profile photo URL** after upload, shorten TTL on that field or use write-through for the profile key only. Mixed strategies per data type is normal.

## Trade-offs

- **Cache-aside:** flexible, but easy to forget invalidation on one code path → stale bugs.
- **Write-through:** predictable cache contents, but writes pay DB + cache latency every time.
- **Write-back:** best write throughput, but hardest to reason about on failures and migrations.
- **Read-through:** centralizes miss logic, but harder to customize per endpoint.
- **Write-around:** keeps write-once/read-rarely data out of the cache, but recent writes are always a miss on first read.

**Thundering herd** appears on mass expiry or cold start (many misses at once). It is addressed in L04 with locking, singleflight, or probabilistic early refresh.

## In interviews / at work

Default answer: "**Cache-aside** for hot reads, invalidate on write, TTL as safety net." Mention write-through only when the interviewer stresses immediate read-your-writes from the cache layer. Document which endpoints mutate which keys. Integration tests should assert cache invalidation on write APIs.

## Key takeaways

- The patterns differ by **who** loads and **when** the DB is updated, and read and write policies are combined (e.g. read-through + write-around).
- Write-through for always-fresh reads (stock prices), write-around for write-heavy data whose popularity is only known on read (tweets), write-back for very high write rates that tolerate lag (order status).
- Cache-aside is the usual production default, and invalidation is part of the write API contract.
- Write-back optimizes writes at the cost of durability and operational complexity.
- Mixed strategies per entity (e.g. static assets CDN + Redis for sessions) is good design.