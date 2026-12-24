---
id: M7-L03
title: Delivery Guarantees & Backpressure
module: M7-async-communication
clips: []
---

# Delivery Guarantees & Backpressure

## Learning goals

- Distinguish **at-most-once**, **at-least-once**, and **exactly-once** delivery semantics.
- Explain why distributed systems default to **at-least-once** and what **idempotency** buys you.
- Define **backpressure** and apply flow-control tactics (prefetch, rate limits, scaling).
- Design **dead-letter queues (DLQ)** and poison-message handling.

## Core concepts

**Delivery guarantee** describes what can happen to a message when producers, brokers, or consumers fail mid-flight.

| Guarantee | Meaning | Typical mechanism |
|-----------|---------|-------------------|
| **At-most-once** | Message may be **lost**, never duplicated | Fire-and-forget, no retry, consumer ACKs before processing (risky) |
| **At-least-once** | No loss under retries, but **duplicates** possible | ACK after processing + retry on timeout/crash |
| **Exactly-once** | Each logical message processed once | Broker transactions + idempotent consumer + dedup store (hard, often scoped) |

True **end-to-end exactly-once** across services is rare. Production usually implements **at-least-once delivery** plus **idempotent** consumers (dedupe by `message_id` or business key in DB).

```mermaid
sequenceDiagram
  participant W as Worker
  participant Q as Queue
  participant DB as Database
  Q->>W: deliver (id=abc)
  W->>DB: insert processed_messages(abc)
  alt already seen abc
    DB-->>W: conflict / skip
    W->>Q: ACK
  else first time
    W->>DB: apply business effect
    W->>Q: ACK
  end
```

**Producer idempotency:** include stable `idempotency_key`, and the broker or consumer dedupes.

**Consumer crash window:** if you ACK **before** finishing work, you get **at-most-once** (loss on crash). If you ACK **after** work, crash before ACK → **redelivery** (at-least-once). Choose ACK timing deliberately.

### Exactly-once illusions

Marketing "exactly-once" often means **exactly-once semantics on a stream partition** (Kafka transactions) or **effectively-once** = at-least-once + idempotent writes. Interview answer: "We guarantee at-least-once delivery, and handlers are idempotent so duplicates are safe."

### Backpressure

When **producers outpace consumers**, queue depth grows → latency from enqueue to process increases → risk of **memory/disk exhaustion** or SLO breach. **Backpressure** pushes slowness upstream so the system fails gracefully instead of catastrophically.

```mermaid
flowchart TB
  Fast[Fast producers]
  Q[(Growing queue)]
  Slow[Slow consumers]
  Fast --> Q --> Slow
  Q -.->|signals| Fast
```

Tactics:

| Tactic | Effect |
|--------|--------|
| Scale consumers (horizontal) | Raise drain rate when work is parallelizable |
| **Prefetch / max in-flight** limits | Stop one consumer hoarding unacked work |
| Producer **rate limiting** | Shed load before broker overload |
| **Bounded queues** + reject / 503 | Force callers to retry with jitter |
| Priority queues | Protect critical traffic |
| Drop / sample (rare) | Only with explicit product consent (metrics) |

Monitor: **queue depth**, **consumer lag**, **processing time p99**, **age of oldest message**.

### Dead-letter queue (DLQ)

After **max retries**, move poison messages to a **DLQ** instead of infinite redelivery (which blocks shards or poisons throughput). This builds on video material from earlier lessons. The Message Queue lesson covers strict-FIFO head-of-line blocking, which is the problem a DLQ avoids. The Pub-Sub lesson covers poison messages, DLQ failure reports, and "process once" (idempotency).

```mermaid
flowchart LR
  Main[(Main queue)]
  W[Consumer]
  DLQ[(Dead-letter queue)]
  Main --> W
  W -->|fail N times| DLQ
```

Operational playbook:

1. Alert on DLQ depth.
2. Inspect message payload, stack traces, version skew.
3. Fix bug or bad data, then **replay** to main queue after fix.
4. For toxic messages, discard with audit record.

Combine DLQ with **visibility timeout** / **delay queues** for exponential backoff on transient errors.

## Worked example

Payment **webhook processor**:

- Guarantee: at-least-once from SQS → worker.
- Idempotency: `webhook_event_id` unique in DB, so duplicate delivery updates nothing harmful.
- Backpressure: max 10 concurrent handlers per instance, auto-scale on queue depth, and API gateway rate-limits enqueue endpoint.
- DLQ after 5 failures. On-call replays after partner outage ends.

## Trade-offs

| Choice | Upside | Downside |
|--------|--------|----------|
| At-least-once + idempotency | Durable, practical | Dedup storage, design effort |
| At-most-once | Simple, low latency | Silent data loss |
| Aggressive prefetch | Throughput | One slow message blocks slot, unfair |
| Strict bounded queue | Protects broker | Producers must handle rejection |
| Infinite retry | No manual DLQ | Poison message stalls partition |

## In interviews / at work

State guarantees **per hop** (broker → consumer), not hand-wavy "exactly once everywhere." Describe ACK timing, idempotency keys, and DLQ. For overload: "We scale consumers, cap prefetch, and rate-limit producers, and we alert on lag."

## Key takeaways

- **At-least-once** is the production default, and **idempotent** consumers make duplicates safe.
- ACK **after** successful processing, and design dedup with message or business ids.
- **Backpressure** = measure depth/lag and limit or scale before the broker drowns.
- **DLQ** + replay contains poison messages without stalling the whole pipeline.