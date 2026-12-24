---
id: M8-L03
title: API Handling Monitoring
module: M8-reliability-observability
clips: ["40-api-handling-monitoring"]
---

# API Handling Monitoring

## Learning goals

- Instrument **HTTP/gRPC APIs** with rate, errors, and latency (RED) per route and status class.
- Split **client faults (4xx)** from **server faults (5xx)** in dashboards and SLOs.
- Define SLIs for availability and latency that match user experience.
- Use synthetic checks and real-user monitoring as complementary probes.
- Apply the video's four API checks (throughput vs capacity, error codes, health checks, latency) and read **percentiles** (P50/P90/P99) instead of averages.

## Core concepts

API monitoring answers: **Are we serving correct contracts at acceptable speed and volume?** Instrument at the **edge** (gateway) and **service** (app middleware) for defense in depth.

### From the video: four things to watch on every API

1. **Throughput.** Suppose a server can handle **10k requests/s**. If it is already at 8k-9k, an **alert** should fire so you can move traffic to other servers **before** you hit the limit and the server goes down.
2. **Error codes.** Count **5xx**, **4xx** (and, in the video, **3xx**) responses. Keep **logging** in place so developers can find the RCA, and **alert** when a count rises past a set point.
3. **Health checks.** Use **active** checks (probe a health endpoint) and **passive** checks (watch real traffic for failures), as covered with load balancers in Module 5. Keep watching the **200** responses to confirm each component is alive and answering correctly.
4. **Latency.** Measure it with **percentiles**, not averages (worked example below).

> Notes:
> - **Throughput** is the request rate you are **actually serving**. The 10k/s figure in the video is the server's **capacity**. The useful alert is the **ratio** of throughput to tested capacity (headroom). Load-test to learn that capacity.
> - **3xx redirects are not errors.** Track them only to catch redirect loops or misrouting. Alert on 5xx (server faults) and unusual 4xx patterns.

### From the video: why averages lie about latency

The instructor takes **10 requests** and their response times:

- The **average** works out to **6.8 s**, yet most requests finished much faster. A few slow ones drag the mean up, which gives "a wrong impression" of the service.
- After sorting the times in ascending order, **P50 = 4 s**: half the requests finish in 4 s or less.
- **P90 = 12 s**: 90% of requests finish in 12 s or less. (The numbers are illustrative. 12 s is not an acceptable API time.)
- The **gap between P50 and P90** means "something is off". Find the APIs responsible for the ~12 s responses and optimise them.
- Large, high-traffic systems also track **P99** and **P99.9**.
- **Alert on unusual behaviour.** If P90 is normally 12 s and requests start taking 50 s, page someone.

```mermaid
flowchart LR
  Raw[Raw response times] --> Sort[Sort ascending]
  Sort --> P50["P50: typical user"]
  Sort --> P90["P90 / P99: tail users"]
  P50 --> Gap{Large P50 vs P90 gap?}
  P90 --> Gap
  Gap -->|yes| Fix[Find slow endpoints and optimise]
  Gap -->|sudden jump| Alert[Alert on-call]
```

In production, compute percentiles from **latency histograms** aggregated across instances. Averaging per-host percentiles is not mathematically valid.

### Golden signals for APIs

| Signal | What to measure | Alerting hint |
|--------|-----------------|---------------|
| **Rate** | RPS/QPS per `method + route` | Traffic drop (routing bug) or surge (attack) |
| **Errors** | Ratio of `5xx` and optionally retryable `4xx` | SLO error budget burn |
| **Duration** | p50/p95/p99 latency | Tail regression |
| **Saturation** | Thread pool, connection pool, queue depth | Backpressure before drops |

```mermaid
flowchart LR
  Client[Clients]
  GW[API Gateway]
  SVC[Service]
  Client --> GW
  GW --> SVC
  GW -. metrics .-> M1[edge RED]
  SVC -. metrics .-> M2[service RED]
```

### Status codes and SLO semantics

- **2xx**: success for SLO numerator (define exceptions like `206` if relevant).
- **4xx**: usually **client** errors. Track for product analytics, typically **exclude** from availability SLO unless bad validation is your bug.
- **5xx**: **server** responsibility, and almost always count against availability.
- **429**: rate limiting. It may be healthy behavior, so document whether it counts as "success" for capacity SLOs.

**Latency SLI:** measure at the **gateway** (user-perceived) and at **service** (isolates your code vs network). Compare both during incidents.

### Dimensions (labels)

Safe low-cardinality labels: `method`, `route template` (`/accounts/{id}`), `status_class`, `region`, `deployment_version`. Avoid unbounded `user_id` on metrics.

### Handling and monitoring together

"API handling" includes **timeouts**, **payload limits**, **auth failures**, and **graceful degradation**. Each should emit structured events:

- Timeout → `504` or `503` with retry guidance, with metric `upstream_timeout`.
- Validation → `400` with stable error codes in body (`error_code` field) for log grouping.
- Auth → `401` vs `403` distinctly. A spike may mean token issuer outage.

## Worked example

Alien Bank publishes `GET /v1/accounts/{id}` with SLO **99.9% success** (non-5xx) and **p99 < 300 ms** at the gateway. A deploy raises validation errors: `4xx` jumps but SLO stays green. The dashboard split catches the regression before partners complain. A later incident shows `5xx` from DB connection pool exhaustion, and a **saturation** metric on pool wait time pages before total meltdown.

Synthetic probes every minute call **critical read paths** from multiple regions, and RUM captures mobile tail latency customers actually feel.

## Trade-offs

| Approach | Pro | Con |
|----------|-----|-----|
| SLO only on 5xx | Clear ownership | Ignores terrible latency |
| Include all 4xx in SLO | Strict | Penalizes user mistakes |
| Per-tenant metrics | Great for B2B | Cardinality / privacy |
| Coarse route buckets | Cheap metrics | Hides one bad endpoint |

Pair **dashboards** (drill down) with **few, high-quality pages** tied to error budget.

## In interviews / at work

Say: "Availability SLI = successful responses / total, success = non-5xx at LB, measured over rolling 30d. Latency SLI = p99 server-side with histogram buckets. I'd dashboard 4xx vs 5xx separately and trace slow requests."

In RFCs, list **SLIs per public endpoint** and who owns on-call for the gateway vs service dashboards.

## Key takeaways

- Alert on throughput **headroom** before hitting capacity, and on error-code counts crossing thresholds.
- Averages hide the tail. Use P50/P90/P99, and treat a wide P50 to P90 gap as a signal to optimise.
- RED per route template. 4xx vs 5xx tell different stories.
- SLIs should reflect user-facing behavior at the gateway.
- Saturation metrics predict 5xx before they spike.
- Stable error codes in JSON bodies make logs and monitors actionable.