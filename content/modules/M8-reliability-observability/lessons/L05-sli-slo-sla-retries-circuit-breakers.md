---
id: M8-L05
title: SLI, SLO, SLA, Retries & Circuit Breakers
module: M8-reliability-observability
clips: []
---

# SLI, SLO, SLA, Retries & Circuit Breakers

## Learning goals

- Define **SLI**, **SLO**, and **SLA** and how **error budgets** drive release policy.
- Choose retry policies (backoff, jitter, caps) without amplifying outages.
- Explain **circuit breaker** states and when they beat blind retries.
- Combine timeouts, retries, and breakers into a defensive call chain.

## Core concepts

### SLI, SLO, SLA

| Term | Definition |
|------|------------|
| **SLI** (indicator) | Measurable aspect of service level (e.g., success rate of `GET /health`) |
| **SLO** (objective) | Target range for an SLI (e.g., 99.9% monthly success) |
| **SLA** (agreement) | Contract with customers. A breach has consequences (credits, penalties) |

**Error budget** = allowed unreliability: for 99.9% monthly availability, budget ≈ 43 minutes downtime per month. When budget burns fast, slow feature launches and focus on reliability work.

```mermaid
flowchart LR
  SLI[SLI measurement]
  SLO[SLO target]
  Budget[Error budget]
  SLA[Customer SLA]
  SLI --> SLO
  SLO --> Budget
  SLO -. tighter than .-> SLA
```

Example SLIs:

- **Availability**: `good_requests / total_requests` (define "good" as non-5xx at gateway).
- **Latency**: `fraction of requests < 300 ms` (histogram + objective on p99).

SLOs should be **achievable** and **owned**. SLAs are usually **looser** than internal SLOs to leave margin.

### Retries

Retries convert **transient faults** into success but can **worsen** overload (retry storms).

Guidelines:

1. **Retry only idempotent** operations, or use **idempotency keys** on writes.
2. **Cap** max attempts (e.g., 3) and total **deadline** (client timeout).
3. Use **exponential backoff with full jitter**: `sleep = random(0, min(cap, base * 2^attempt))`.
4. Retry **timeouts and 429/503** with `Retry-After` when present, and avoid retrying **400/401/404** blindly.
5. Coordinate with **server** rate limits and **load shed** signals.

```mermaid
sequenceDiagram
  participant C as Client
  participant S as Service
  C->>S: request (attempt 1)
  S-->>C: 503
  Note over C: backoff + jitter
  C->>S: request (attempt 2)
  S-->>C: 200
```

### Circuit breakers

A breaker **stops calling** a failing dependency for a cooling period, failing fast locally instead of piling up threads.

States:

| State | Behavior |
|-------|----------|
| **Closed** | Normal calls, track failure rate or consecutive failures |
| **Open** | Reject calls immediately and return fallback or error |
| **Half-open** | Trial probe calls: success → closed, failure → open |

Tune thresholds on **latency and errors** (not just HTTP codes). Half-open probes should be **limited** so recovery is proven without flooding.

**Bulkheads** limit concurrent calls per dependency. Pair them with breakers so one bad partner does not exhaust the pool.

## Worked example

Alien Bank sets **SLO 99.95%** for `POST /transfers` (stricter than public **SLA 99.9%**). Error budget policy: if 7-day burn rate is 10×, freeze optional deploys.

Transfer service calls fraud API with: **200 ms** connect timeout, **500 ms** read timeout, **2 retries** with jitter only on connect timeout and `503`, and a **circuit breaker** opens after 50% failures in 30 s window. When open, transfers **fail closed** (`503`), with no fail-open fraud skip. Mobile clients respect `Retry-After` and idempotency keys on repost.

## Trade-offs

| Pattern | Wins | Losses |
|---------|------|--------|
| Aggressive retries | Better perceived success | Amplifies backend outage |
| Circuit breaker | Protects caller threads | Sudden "all failed" until half-open |
| Tight SLO | Strong UX | Less feature velocity |
| Loose SLA | Sales flexibility | Internal teams ignore reliability |

**Timeouts everywhere**: a retry without a deadline can hang forever.

## In interviews / at work

Template: "I'd define SLIs at the load balancer, set SLO slightly above product needs, use error budgets in planning. Outbound calls get timeout + limited retries with jitter + breaker, and writes use idempotency keys."

Document breaker thresholds in service READMEs, and measure **retry counts** as a metric, because spikes often precede incidents.

## Key takeaways

- SLI measures, SLO targets, SLA contracts. Keep internal SLO stricter than SLA.
- Error budgets connect reliability to engineering priorities.
- Retries need caps, jitter, idempotency, and alignment with timeouts.
- Circuit breakers fail fast to protect callers, and half-open validates recovery.