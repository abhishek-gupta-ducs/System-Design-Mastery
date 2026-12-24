---
id: M4-L03
title: Eviction Policies
module: M4-caching
clips: ["26-cache-eviction-policies"]
---

# Eviction Policies

## Learning goals

- Describe LRU, MRU, LFU, FIFO, LIFO, and TTL eviction and what each optimizes for.
- Relate eviction to fixed memory and hit ratio under real traffic skew.
- Combine TTL (expiration) with explicit eviction policies in Redis/Memcached.
- Pick a policy for interview scenarios (feed chunks vs session tokens).

## Core concepts

Caches have **bounded memory**. When full, something must go. That is **eviction**. Policies decide which keys leave:

```mermaid
flowchart TD
  New[New SET needs space]
  Full{At capacity?}
  Evict[Apply eviction policy]
  Store[Store entry]
  New --> Full
  Full -->|no| Store
  Full -->|yes| Evict --> Store
```

### LRU (Least Recently Used)

Evict the key **not accessed for the longest time**. Exploits temporal locality, so "hot" data stays. Common default (Redis `allkeys-lru`, many in-process caches). Weakness: **one-time scan** of many keys can flush useful data if the working set suddenly grows.

*Video example:* when a new iPhone (17 Pro Max) launches, everyone searches for it and almost nobody looks at the iPhone 11 any more, so the iPhone 11 entries are the least recently used and get evicted.

### MRU (Most Recently Used)

The opposite of LRU: evict the **most recently accessed** entry. It sounds strange, but it fits workloads where something you just used is the *least* likely to be needed again:

- *Video example (video streaming):* while you watch a YouTube video, segments you have already played are unlikely to be replayed, so they can be dropped while upcoming segments stay buffered.
- *Video example (coupons):* once a shopper has applied a coupon, that coupon data is no longer needed in the cache. (In practice this is usually handled by explicitly deleting the key rather than by a cache-wide MRU policy.)
- Classic textbook case: repeated **sequential scans** of a dataset larger than the cache, where LRU always evicts exactly the item needed next.

### LFU (Least Frequently Used)

Evict the key with the **lowest access count** (often with aging so old popularity decays). Better when some items are repeatedly hot over long periods (iconic product SKUs). More bookkeeping, and it can be slow to admit new hot items ("cache pollution").

*Video example:* a shopper who keeps browsing gadgets (a secondary monitor) and clothes, but searched for a plant only once after seeing it on Instagram. The plant search is least frequently used and is evicted first.

### FIFO (First In, First Out)

Evict oldest inserted entry regardless of use. Simple and fast, but usually **worse hit ratio** than LRU/LFU unless access is strictly cyclic. Rare as primary policy for application caches. The video's illustration: a cache capped at 180 MB: once full, the first entry ever added is removed, without considering frequency or recency.

### LIFO (Last In, First Out)

Evict the **most recently inserted** entry, like popping a stack. The oldest entries stay longest. This differs from MRU: LIFO looks at **insertion order**, MRU looks at **access time**. LIFO is rarely used for application caches because new (often hot) data is thrown away first.

> **Transcript note:** the auto-generated transcript mislabels LIFO as "LFU" near the end of the clip. The instructor means *last in, first out*. The video leaves use cases for FIFO and LIFO as an exercise.

### TTL (Time To Live)

Each key expires after a set duration. TTL is **expiration**, not a full replacement for capacity eviction. When memory is full you still need LRU/LFU (or `maxmemory` policy in Redis). TTL bounds staleness and spreads expiry times if jittered.

| Policy | Best when | Watch out |
|--------|-----------|-----------|
| LRU | General skewed reads, sessions | Scan / burst of new keys |
| MRU | Sequential scans, already-consumed items (played video segments) | Terrible for normal skewed reads |
| LFU | Stable hot set, catalog heroes | New viral item slow to warm |
| FIFO | Simple buffers, streaming windows | Poor under skew |
| LIFO | Rare, keep the earliest-loaded set fixed | Evicts newest (often hottest) data |
| TTL | Compliance, freshness caps | Thundering herd at expiry |

Redis `maxmemory-policy` examples: `volatile-lru` (only keys with TTL), `allkeys-lfu`, `noeviction` (returns errors, which protects latency but writes fail when full).

## Worked example

Redis 8 GB, 2 GB working set of session keys + 10 GB of cache-aside API keys without TTL. Without eviction policy or TTL, Redis hits `noeviction` and `SET` fails during a marketing push. Fix: set **TTL per key** (e.g. 300s on API cache), `maxmemory` 7 GB, `allkeys-lru` so cold keys evict before OOM, and monitor **evicted_keys**.

## Trade-offs

- LRU is a strong default. Tune when access is frequency-heavy over long horizons (consider LFU).
- TTL alone does not cap memory if keys are constantly added. You need capacity eviction too.
- `noeviction` preserves correctness for pure cache but pushes failure to writers. It is sometimes right for "cache optional" paths with fallback to DB.
- Per-key size variance: one huge value can evict thousands of small hot keys, so consider size-aware caching or separate clusters.

## In interviews / at work

Name policy + **why** for the workload: "Session store → TTL matching idle timeout + LRU under cap." "Product metadata → long TTL + invalidate on change, LRU for cap." Measure evictions and hit ratio after launches. Avoid identical TTL on millions of keys (synchronized expiry → stampede).

## Key takeaways

- Eviction picks victims when space runs out, and TTL limits lifetime. Use both.
- LRU fits most read-heavy skewed workloads, LFU fits stable popularity, and FIFO seldom wins on hit ratio.
- MRU and LIFO are niche: MRU for "just used, won't need again" access (sequential scans, watched video segments), and LIFO evicts by newest insertion.
- Configure Redis (or equivalent) `maxmemory` and policy before production traffic proves you wrong.
- Monitor evictions, memory, and hit ratio together, not hit ratio alone.