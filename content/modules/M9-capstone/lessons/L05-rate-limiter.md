---
id: M9-L05
title: Rate Limiter Design
module: M9-capstone
clips: []
---

# Rate Limiter Design

## Learning goals

- Place a **rate limiter** at the edge vs in service mesh vs per-API.
- Implement **token bucket** and **sliding window** at scale with Redis or local+broadcast hybrid.
- Handle **distributed correctness**, **hot keys**, and **fail-open vs fail-closed** policies.

## Core concepts

Rate limiting protects APIs from abuse, ensures **fair sharing**, and underpins **tiered products** (free vs paid quotas). Decisions:

- **Identity**: IP, API key, user id, combination.
- **Scope**: global, per-endpoint, per-tenant.
- **Algorithm**: fixed window, sliding window, token bucket, leaky bucket.
- **Response**: HTTP `429`, `Retry-After`, consistent error body.

## Worked example

### Requirements

**Functional**

| Feature | Notes |
|---------|--------|
| Limit rules | e.g. 100 req/min per API key, 10 req/s burst for expensive endpoints |
| Dynamic config | Change limits without redeploy |
| Whitelist | Bypass for internal services |
| Visibility | Metrics on throttled requests |

**Non-functional**

| Attribute | Assumption |
|-----------|------------|
| Traffic | 1M RPS aggregate through gateway |
| Latency overhead | &lt; 1 ms p99 on limit check |
| Accuracy | ~1% error acceptable vs strict audit |
| Availability | Limiter failure policy explicit |

### Estimates

| Metric | Notes |
|--------|--------|
| Keys | 10M active API keys → Redis cluster, **hash tags** per key |
| Memory | Sliding window log costly, **counter + TTL** or **token bucket** ~O(1) per key |
| QPS to Redis | 1M RPS if central, so need **local token cache** with periodic sync |

### High-level design

```mermaid
flowchart LR
  CLIENT[Clients]
  EDGE[API gateway / LB]
  RL[Rate limiter middleware]
  REDIS[(Redis cluster)]
  API[Backend services]
  CFG[(Rules config)]
  METRICS[Metrics]
  CLIENT --> EDGE --> RL
  RL --> REDIS
  RL --> CFG
  RL --> API
  RL --> METRICS
```

**Request path:** Extract **identity** + **route rule**. Run algorithm atomically in Redis (`INCR` + `EXPIRE`, or Lua script for token bucket). If allowed, forward, else `429` with `Retry-After`.

**Alternative:** **Envoy/sidecar** rate limits with gRPC to global RL service.

### Deep dives

**1. Token bucket**  
Tokens refill at rate `r` with capacity `burst`. Allows bursts while bounding average. Lua:

- `tokens = min(capacity, tokens + (now - last) * r)`
- If `tokens >= 1`, decrement and allow.

**2. Sliding window log**  
Precise, but memory per key grows with window, so use only for low-volume strict limits.

**3. Fixed window**  
Simple `INCR` per minute bucket. **Boundary spike** at rollovers, so mitigate with sliding counter or two-window average.

**4. Distributed deployment**  
**Local counters** per pod with **gossip/sync** underestimate global usage (more permissive), which is acceptable for abuse protection. Stricter tiers use **central Redis** with pipelining.

**5. Hot keys**  
Viral tenant: **shard limit** across internal sub-keys or dedicated higher quota with monitoring.

**6. Failure policy**  
**Fail-open** (allow traffic) vs **fail-closed** (block). Payments often fail-closed, and public read APIs often fail-open with alert.

## Trade-offs

| Choice | Pros | Cons |
|--------|------|------|
| Central Redis | Accurate global | Latency, hot keys |
| Local approximate | Very fast | Less accurate |
| Gateway enforcement | One choke point | Must propagate identity headers |
| Per-service limits | Fine-grained | Inconsistent UX |

## In interviews / at work

State **algorithm**, **storage**, **identity**, and **429 contract**. Mention **race conditions** solved by atomic Redis scripts.

**Rubric:** Token bucket or sliding window described, distributed story, fail-open/closed, per-client keys, minimal added latency.

Mistakes: per-request DB write, non-atomic read-modify-write, no burst handling, unlimited body size bypass.

## Key takeaways

- **Token bucket** is the default interview answer for API rate limits.
- Use **atomic operations** (Lua/`INCR`) in Redis for multi-instance correctness.
- Combine **edge enforcement** with **tiered rules** and clear **429 + Retry-After** semantics.