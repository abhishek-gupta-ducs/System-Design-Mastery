---
id: M4-L04
title: Invalidation & Cache Stampede
module: M4-caching
clips: []
---

# Invalidation & Cache Stampede

## Learning goals

- List invalidation tactics: delete, update-in-place, TTL, versioned keys, and event-driven purge.
- Define **cache stampede** (thundering herd) and what triggers it.
- Apply mitigations: locking, singleflight, stale-while-revalidate, probabilistic early expiration.
- Design invalidation for multi-layer caches (CDN + Redis + in-process).

## Core concepts

**Cache invalidation**: making stale entries disappear or become unreachable before TTL. Famous hard problem because writes touch many keys and layers.

```mermaid
flowchart LR
  Write[Write / update DB]
  Inv{Invalidation strategy}
  Del[DELETE cache keys]
  Ver[Bump version in key]
  Pub[Publish invalidation event]
  Write --> Inv
  Inv --> Del
  Inv --> Ver
  Inv --> Pub
```

Common tactics:

| Tactic | Idea | When |
|--------|------|------|
| Delete key | Next read reloads | Cache-aside after DB commit |
| Update cache | Write new value to cache | Write-through or small objects |
| TTL only | Let time heal | Low risk staleness |
| Versioned keys | `item:42:v7` after publish | CDN + immutable URLs |
| Tag-based purge | `tag:product:42` → many keys | Frameworks, CDN surrogate keys |

**Event-driven:** message bus notifies app instances to drop in-process cache, Redis `DEL` in consumer, and CDN API purge for URLs. Order matters: **commit DB first**, then invalidate outward (or use versions so old cache is harmless).

### Cache stampede

Many concurrent requests miss the same hot key (expired TTL, cold start, deployment) and **all** hammer the backing store at once, causing latency spikes, DB overload, cascading failure.

```mermaid
sequenceDiagram
  participant R1 as Request 1..N
  participant Cache
  participant DB
  R1->>Cache: GET hot_key (expired)
  Cache-->>R1: miss
  R1->>DB: heavy query
  Note over R1,DB: N identical queries in parallel
```

Mitigations:

1. **Mutex / per-key lock**: one loader refreshes while others wait or get stale value.
2. **Singleflight** (request coalescing): duplicate in-flight loads share one DB call.
3. **Stale-while-revalidate**: serve slightly stale value while one worker refreshes async.
4. **Probabilistic early refresh**: recompute before TTL ends under jitter so expirations do not align.
5. **Never expire all at once**: TTL jitter, warm cache after deploy, soft launch.

**Negative caching:** cache short TTL for "not found" to protect DB from repeated misses on attack or bug.

## Worked example

Homepage aggregator caches `home:feed` for 30s. At T+30s, 5k RPS all miss and each runs a 200 ms fan-out query. Fix stack: **singleflight** in app for `home:feed`, TTL **25-35s jitter**, **stale-while-revalidate** 60s (serve old feed while one refresh runs), pre-warm via cron every 20s. DB sees at most one refresh wave.

Multi-layer: bump `home:feed:v{deployId}` on schema change so Redis and CDN do not serve structurally wrong JSON, and purge CDN on publish.

## Trade-offs

| Approach | Pro | Con |
|----------|-----|-----|
| Aggressive delete on write | Freshest data | Miss storms if many readers |
| Long TTL + rare invalidation | High hit ratio | Staleness windows |
| Lock on miss | Protects DB | Lock contention, slower misses |
| Versioned keys | Simple CDN | More keys, storage |

Invalidating "everything related to user 7" without a plan → either missed keys (stale) or over-delete (miss storm). Prefer **explicit key registry** or tags.

## In interviews / at work

When asked about caching pitfalls, say **invalidation** and **stampede** before listing Redis. For feeds and leaderboards, combine TTL jitter + singleflight. Run load tests that expire a hot key. Alert on miss latency and DB QPS correlation.

## Key takeaways

- Invalidate after durable write, and version keys when multiple cache layers exist.
- Stampede = correlated misses on hot data. Mitigate with coalescing, jitter, and stale-while-revalidate.
- TTL alone is a blunt invalidation tool, so pair it with event or delete on mutation paths.
- Negative caching and warmup are part of production cache design, not optional extras.