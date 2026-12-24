---
id: M8-L02
title: Monitoring and Observability
module: M8-reliability-observability
clips: ["39-monitoring-and-observability"]
---

# Monitoring and Observability

## Learning goals

- Contrast **monitoring** (known-unknowns alerts) with **observability** (debug novel failures).
- Name the three pillars: **metrics**, **logs**, and **traces**, and when to use each.
- Sketch a minimal signals stack from app to on-call.
- Tie signals to **SLOs** and alert hygiene (symptoms vs causes).
- Walk through the video's maintenance-phase checklist and its split into **API monitoring** plus **machine monitoring**.

## Core concepts

### From the video: building is not maintaining

The instructor calls monitoring and observability the topic many courses skip. Once a product is built and deployed, the **maintenance phase** is mostly about knowing whether it is working, not about adding features. His checklist:

- Are there **errors** in the system, and are we **recording** errors and edge cases correctly?
- Is **every component** (each server, database, and so on) healthy?
- Do we have **logs** so **each customer request can be tracked**?
- When something fails, can a developer get to the **RCA** (root-cause analysis) and debug it?
- If a component goes down, is there a **backup system** to take over?
- Are there **alerts** that warn us **beforehand**, so we can act early?

He then uses a microservice to show **what** to monitor. A service either **handles** a request itself or **forwards** it to another service. Either way, you watch two things at once:

```mermaid
flowchart LR
  Req[Incoming request] --> MS[Microservice]
  MS -->|handles| Work[Process locally]
  MS -->|or forwards| Other[Another microservice]
  MS -. watch .-> API["API monitoring: throughput, error codes, health, latency"]
  MS -. watch .-> Machine["Machine monitoring: CPU, memory, disk and network I/O"]
```

The next two lessons cover each half. The rest of this lesson adds the standard industry framing: monitoring vs observability, and the three pillars.

**Monitoring** tells you when something you expected to measure crosses a threshold. **Observability** is whether you can **explore** system behavior from external outputs to answer "why is p99 up?" without redeploying printf.

```mermaid
flowchart TB
  App[Services]
  App --> M[Metrics time series]
  App --> L[Structured logs]
  App --> T[Distributed traces]
  M --> Dash[Dashboards + SLO burn]
  L --> Search[Log search]
  T --> TraceUI[Trace waterfall]
  Dash --> Page[On-call]
  Search --> Page
  TraceUI --> Page
```

### Metrics

Numeric aggregates over time: QPS, error rate, latency histograms, saturation (CPU, queue depth). Cheap at high volume, and great for **dashboards and alerting**. Use **RED** (Rate, Errors, Duration) for request services and **USE** (Utilization, Saturation, Errors) for resources.

### Logs

Discrete events with context (request ID, user, shard). Prefer **structured JSON** over printf soup. Logs excel at **audit**, slow-query details, and business events, but high-cardinality search gets expensive.

### Traces

End-to-end paths across services (spans with parent IDs). Essential for microservices: find which hop added 800 ms. Sampling is required at scale (head-based for errors, tail-based for latency outliers).

### Monitoring vs observability in practice

| Question | Best tool |
|----------|-----------|
| "Are we violating SLO?" | Metrics + SLO dashboard |
| "Which endpoint regressed?" | Metrics broken down by route |
| "Why did this request fail?" | Trace + correlated logs |
| "What did user X do?" | Logs (with privacy controls) |

**Cardinality trap:** unique user IDs as metric labels explode storage. Put high-cardinality IDs in logs/traces, not metric labels.

## Worked example

Alien Bank's payment API alert fires on **5xx rate > 0.5%** for 5 minutes (symptom). On-call opens the **SLO dashboard** (metrics), finds `POST /transfers` elevated. A **trace** shows fraud service span timeout, and **logs** with the same `trace_id` confirm TLS handshake errors after a cert rotation. It was a config **fault** misclassified initially as "fraud is slow."

## Trade-offs

| Choice | Upside | Downside |
|--------|--------|----------|
| Alert on symptoms (latency, errors) | Pages match user pain | Needs good SLO definition |
| Alert on causes (CPU > 90%) | Early warning | Noisy, since high CPU may be fine |
| 100% trace sampling | Complete picture | Cost and performance |
| 1% sampled traces + log IDs | Cheaper | May miss rare bugs |

Invest in **correlation IDs** propagated from gateway through workers so metrics, logs, and traces stitch together.

## In interviews / at work

Interview answer template: "I'd instrument RED metrics per service, structured logs with request ID, and distributed tracing across sync calls and async jobs. Alerts page on **SLO burn** and error budget, not every CPU blip."

At work, define **ownership** per dashboard. Run **game days** to prove signals actually detect injected failures. Review alert fatigue quarterly.

## Key takeaways

- Maintaining a product means continuously answering: are there errors, is every component healthy, can each request be traced to an RCA, is there failover, and do alerts fire early?
- Monitor every service on two axes at once: **API behaviour** and **machine resources**.
- Metrics for aggregates and SLOs, logs for narrative, traces for latency across hops.
- Observability supports questions you did not pre-build dashboards for.
- Low-cardinality metrics, high-cardinality details in logs/traces.
- Alert on user-visible symptoms tied to error budgets where possible.