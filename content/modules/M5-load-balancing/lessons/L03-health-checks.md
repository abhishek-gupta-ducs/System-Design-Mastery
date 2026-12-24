---
id: M5-L03
title: Health Checks
module: M5-load-balancing
clips: ["29-load-balancer-health-checks"]
---

# Health Checks

## Learning goals

- Distinguish **liveness** versus **readiness** for backends.
- Describe active (synthetic) versus passive (inline) health probing.
- Explain thresholds, intervals, and graceful drain during deploys.
- Connect health state to client-visible availability.

## Core concepts

A load balancer must not send traffic to backends that cannot serve. **Health checks** mark instances **healthy** or **unhealthy** and adjust the routing pool.

```mermaid
stateDiagram-v2
  [*] --> Healthy
  Healthy --> Unhealthy: N failed probes
  Unhealthy --> Healthy: M consecutive successes
  Healthy --> Draining: Admin drain / deploy
  Draining --> Unhealthy: Connections finished
```

### Active health checks

The LB periodically sends probes **to** each backend:

| Probe type | Example | Pros / cons |
|------------|---------|-------------|
| HTTP GET | `GET /health` → 200 | Validates app stack, must be cheap |
| TCP connect | Open port 8080 | Fast, but app may be wedged with port open |
| gRPC / custom | Health RPC | Rich semantics |

Configure **interval**, **timeout**, **healthy threshold** (successes to rejoin), and **unhealthy threshold** (failures to eject). Aggressive timeouts flap, and lenient timeouts keep bad nodes in rotation too long.

### Passive health checks

Infer health from **real traffic**: 5xx rates, timeouts, reset connections. Complements active checks (catches failures active probes miss) but reacts only after user traffic suffers unless combined.

The video's framing: in the **passive** way the LB adds **no extra requests and no extra load**. It just observes how servers respond to actual user traffic and notices when one stops responding. In the **active** way the LB **sends additional requests** of its own and judges health from those responses.

### From the video: health parameters

The instructor lists three parameters (example values are his):

| Parameter | Video's description | Standard LB meaning |
|-----------|--------------------|---------------------|
| **Interval** | How often to check, e.g. every 5 s | Same: time between probes (commonly 5-30 s) |
| **Timeout** | A server that normally answers in 50 ms-5 s suddenly takes 10 s → investigate code, config, or competing work | How long the LB waits for a **probe** response before counting it as a failure (commonly 2-10 s) |
| **Thresholds** | Unhealthy: raise an alarm after ~20 failed calls. Healthy: check after ~100 successful calls | Unhealthy = **consecutive failed probes** before the server is removed from rotation (commonly 2-5). Healthy = **consecutive successful probes** before it is added back (commonly 2-10) |

> **Note:** the video describes timeout and thresholds mostly as *alerting* rules for humans. On a load balancer they are primarily **routing** rules: crossing the unhealthy threshold automatically **ejects** the server from the pool, and crossing the healthy threshold **re-admits** it. Alerting on error rates is a separate (and still useful) monitoring concern.

The video also ties health data to **capacity decisions**: knowing load patterns (e.g. an India-only app is busy by day, busier in the evening, quiet at night) lets you scale up for peaks and scale down at night to save cost. In practice this is done by an autoscaler reading metrics, with LB health checks deciding which instances receive traffic.

### Liveness vs readiness

- **Liveness**: process is up. Restart if failing (orchestrator concern).
- **Readiness**: instance can accept **new** traffic (DB migrated, warm cache loaded, dependency OK). LB should use **readiness** for membership in the pool.

A `/health` that always returns 200 while the app cannot reach the database is a **false healthy**. Checks should validate critical dependencies or expose `/ready` separate from `/live`.

### Draining and deploys

**Connection draining**: stop new requests to an instance, let in-flight work finish, then remove. Enables zero-downtime deploys with rolling updates.

```mermaid
sequenceDiagram
  participant LB
  participant Old as Old instance
  participant New as New instance
  LB->>Old: Stop new assignments
  Note over Old: Finish in-flight
  LB->>New: Add after health pass
```

## Worked example

Three API servers. One runs out of disk and returns 500 on half of requests. TCP checks still pass. Fix: HTTP check hits `/ready` which fails if disk > 90%. LB ejects the node after three failed probes, and on-call gets paged from metrics, not only from angry users.

## Trade-offs

| Choice | Trade-off |
|--------|-----------|
| Shallow `/health` | Fast, but may hide dependency failures |
| Deep checks (DB ping) | Accurate, but adds load on DB and risks stampeding the health endpoint |
| Fast ejection | Quick protection, but flapping during blips |
| Slow ejection | Stable, but users hit failing node longer |

**Thundering herd on recovery:** when many unhealthy nodes return at once, traffic surges to them. Use **gradual warmup** or ramp weights after they rejoin.

## In interviews / at work

Specify health check **type**, **endpoint**, and what **ready** means. Tie deploy strategy to **draining**. For Kubernetes, align cloud LB health checks with **readiness probes** (not identical paths, but same intent).

## Key takeaways

- Remove unhealthy backends automatically. Define healthy with **readiness**, not just open ports.
- Tune thresholds to balance **flapping** vs **slow failure detection**. Thresholds count **consecutive** probe results and drive automatic ejection and re-admission.
- Passive checks add no load (observe real traffic), while active checks send extra probe requests.
- Drain connections for **safe deploys**.
- Combine active probes with **passive** signals and metrics for production.