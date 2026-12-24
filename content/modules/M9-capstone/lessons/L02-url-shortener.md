---
id: M9-L02
title: URL Shortener Design
module: M9-capstone
clips: []
---

# URL Shortener Design

## Learning goals

- Design a **read-heavy** key-value redirect service with global latency and analytics.
- Compare **ID generation** strategies (counter, random, base62 hash).
- Cover **cache, CDN, and database** layering for 100:1+ read/write ratios.

## Core concepts

A URL shortener maps a short code (e.g. `abc12`) to a long URL. Core operations:

- **Create**: `POST /urls` → short link (idempotent with client key optional).
- **Redirect**: `GET /{code}` → `301/302` to long URL (hottest path).
- **Optional**: analytics (clicks), expiration, custom aliases, abuse scanning.

The redirect path must be **fast**, **highly available**, and **safe** (no open redirects to internal networks).

## Worked example

### Requirements

**Functional**

| Feature | Notes |
|---------|--------|
| Shorten URL | Given long URL, return short URL, and reject invalid/malicious targets |
| Redirect | Resolve code → HTTP redirect |
| Uniqueness | Same long URL may map to same code (optional dedup) or new code (policy) |
| Custom alias | Premium users pick code if available |
| Analytics | Click counts, referrers (async) |

**Non-functional**

| Attribute | Assumption |
|-----------|------------|
| Traffic | 100M new URLs/month, **100:1** redirect:create ratio |
| Latency | Redirect p99 &lt; 50 ms (edge-adjacent) |
| Availability | 99.99% redirects |
| Durability | Links permanent unless TTL set |

### Estimates

| Metric | Math |
|--------|------|
| Creates | 100M/mo ≈ **40 writes/s** avg |
| Redirects | 40 × 100 ≈ **4k/s** avg, peak **~40k/s** (10×) |
| Storage (5 years) | 100M/mo × 60 mo × (~500 B row) ≈ **3 TB** metadata (manageable) |
| Read QPS | Dominated by cache + CDN, DB only on miss |

Short code length: 7 chars base62 → 62^7 ≈ 3.5T space, which is plenty with random/counter encoding.

### High-level design

```mermaid
flowchart LR
  CLIENT[Clients]
  CDN[CDN / edge cache]
  LB[Load balancer]
  API[Write API]
  REDIR[Redirect service]
  CACHE[(Redis cluster)]
  DB[(Primary SQL or KV)]
  MQ[Analytics queue]
  DW[(Click analytics DB)]
  CLIENT -->|GET /code| CDN
  CDN -->|miss| REDIR
  CLIENT -->|POST /urls| LB --> API
  REDIR --> CACHE
  REDIR --> DB
  API --> DB
  REDIR --> MQ --> DW
```

**Read path:** `GET /{code}` at edge. **CDN** or **Redis** holds `code → long_url`. On miss, **redirect service** reads **DB**, populates cache, issues **301** (permanent) or **302** (stats flexibility).

**Write path:** Validate URL (scheme, blocklist, SSRF-safe fetch optional). Generate code in app or DB sequence. Put a **unique index** on `code` and store `(code, long_url, user_id, created_at)`.

### Deep dives

**1. ID generation**

- **Counter + base62**: monotonic ID from DB/Redis `INCR`, then encode. Dense, no collision checks.
- **Random 62^n**: check uniqueness on insert and retry on conflict.
- **Hash of URL**: fixed length, but collision handling required unless dedup is product rule.

Interview pick: **counter + base62** for simplicity. Mention **distributed ID** (Snowflake) if multi-region writers without single counter.

**2. Hot keys**  
Viral link hammers one code. **CDN caches redirect response** (short TTL if analytics inline, or better, async analytics). Redis **replication** for hot codes.

**3. Custom aliases**  
Separate uniqueness check, reserve namespace, and rate-limit creates per user.

**4. Analytics without slowing redirect**  
Redirect returns immediately, with an **async** event to queue with `(code, ts, referrer, geo from edge)`. Batch insert to columnar store.

**5. Security**  
Block `file://`, internal IPs (SSRF), phishing URLs (async scanner). Rate-limit creates per IP/API key.

## Trade-offs

| Choice | Pros | Cons |
|--------|------|------|
| 301 redirect | CDN/browser cache friendly | Harder to change destination |
| 302 redirect | Easier URL updates | Less caching |
| SQL primary | Strong uniqueness, joins for users | Shard at extreme write scale |
| Dynamo/Cassandra | Huge scale writes | Heavier ops for small problem |
| Dedup long URLs | Saves space | Product may want distinct stats per link |

## In interviews / at work

Lead with **read/write ratio** and **redirect latency**. Draw **edge cache** before database.

**Rubric:** BOE QPS, cache + CDN on read path, unique short codes, 301 vs 302 stated, analytics async, abuse/rate limits mentioned.

Mistakes: single global DB for every redirect without cache, 7-char codes without collision strategy, open redirect vulnerabilities.

## Key takeaways

- URL shorteners are **read-optimized KV lookups** with a thin write API.
- **Counter-base62** is the classic scalable ID story, and **CDN** is mandatory at peak.
- Keep **analytics off the critical redirect path**.