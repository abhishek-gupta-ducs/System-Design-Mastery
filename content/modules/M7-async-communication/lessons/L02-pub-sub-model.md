---
id: M7-L02
title: Pub-Sub Model
module: M7-async-communication
clips: ["37-pub-sub-model"]
---

# Pub-Sub Model

## Learning goals

- Contrast **publish-subscribe** with point-to-point **queues**.
- Explain topics, subscribers, and **fan-out** to many independent consumers.
- Choose pub-sub vs queue for event notification vs job processing.
- Recognize filtering, fan-out limits, and ordering per partition/key.
- Explain poison messages, the **dead-letter queue (DLQ)**, and idempotent consumption.
- List when to use a broker (async, decoupling, deferred jobs) and when to avoid one (low volume, real-time, need for a synchronous result).

## Core concepts

In **publish-subscribe (pub-sub)**, a **publisher** sends a message to a **topic** (or channel), and **multiple subscribers** each receive a **copy** of the message. This is **fan-out**: one event triggers many reactions without the publisher knowing every consumer.

```mermaid
flowchart TB
  Pub[Order service]
  T[[Topic: order.created]]
  SubA[Fraud service]
  SubB[Analytics]
  SubC[Email worker]
  Pub --> T
  T --> SubA
  T --> SubB
  T --> SubC
```

Compare to a **queue**: one message → typically **one** worker among a pool. Pub-sub: one message → **N** subscriber pipelines.

| Pattern | Delivery | Typical use |
|---------|----------|-------------|
| Queue (P2P) | One consumer per message | Background jobs, task queues |
| Pub-sub | Each subscriber gets a copy | Domain events, notifications |
| Stream / log (Kafka) | Durable log, many consumer groups read independently | Event sourcing, replay, analytics |

**Topic**: named stream of events (`user.signup`, `payment.settled`). **Subscription**: a consumer's binding to a topic (or filter). Some brokers support **content-based filters** (e.g., only `region=EU`).

```mermaid
flowchart LR
  subgraph Kafka-like
    L[Partitioned log]
    G1[Consumer group A]
    G2[Consumer group B]
    L --> G1
    L --> G2
  end
```

In log-based systems, **consumer groups** compete **within** a group (like a queue on each partition) but **different groups** each read the full stream. It is a hybrid of queue and pub-sub.

**Ordering:** global order across a topic is expensive. Practical rule: **partition key** (e.g., `order_id`) keeps order for related events on one partition.

### From the video: the broker's responsibilities

The instructor presents pub-sub as "message queues with publishers and (possibly many) subscribers". Publishers **push** messages into the queue, and subscribers **pull** them out. In his model, the broker has four jobs:

1. **Hold** requests, keeping their state until they are handled.
2. **Send** requests to subscribers.
3. **Handle failed requests** using a **DLQ**.
4. **Track subscriber health.** If a subscriber is down, stop sending to it and redirect work to another subscriber. Know which subscribers are fast and send priority work to those.

> Note: steps 2 and 4, where each message goes to one healthy subscriber, describe a **competing-consumer queue**. In standard industry terms, **pub-sub** means every subscription receives its **own copy** (fan-out), as shown above. Both patterns are real. Know which one an interviewer means.

He then walks through **four factors** that affect a pub-sub system:

| Factor | What the video says | Industry nuance |
|--------|---------------------|-----------------|
| **Message order** | Async work usually does not care about order. If it does, use a priority queue, or let the app or a field in the message carry order info | Priority queues **reorder** messages, so they do not preserve arrival order. Use **FIFO queues / partition keys** for per-entity order, or **sequence numbers** so consumers can detect out-of-order messages |
| **Consumption** | Consumers may pick messages in any order (random, or by priority), and there is no guaranteed sequence | True for unordered queues and across partitions |
| **Poison messages** | Messages a subscriber can never process (bad or invalid input, failing after many attempts). Retrying them forever wastes consumer and broker resources | Cap retries with exponential backoff, then dead-letter the message |
| **Idempotency** | A message already processed by subscriber 1 must not be processed again by subscriber 2. Delete it after processing, and optionally record that P1's message was handled by S1 | Brokers give **at-least-once** delivery in practice, so **consumers must be idempotent** (dedupe by message id or business key). Broker-side dedup (e.g., SQS FIFO's dedup window) only partly helps |

**Dead-letter queue (DLQ)**: when a subscriber fails on a message, the broker does not stall. It moves on to the next message and moves the failed one to a separate queue, either to retry it later or to record that it failed. (The video expands DLQ as "dead queue / dead later queue", but the correct name is **dead-letter queue**.) The publisher may have fired and forgotten the message, but it still needs to learn about failures eventually. Surface them through **logs** or an async **report** ("N passed, M failed, and why").

```mermaid
flowchart LR
  Pub[Publisher] --> Q[(Message queue)]
  Q --> Sub[Subscriber]
  Sub -->|fails repeatedly| DLQ[(Dead-letter queue)]
  DLQ --> Report[Logs / failure report to publisher]
```

**When to use a queue or pub-sub (video):** async operations, **decoupling** side work such as user analytics and logging (where users land, why orders fail), **spreading work** across consumers, and **deferred/scheduled** jobs (daily reports, publishing products added during the day in the evening).

**When to avoid (video):**

- **Low request volume.** The instructor calls brokers a "costly service". Managed queues can be cheap at low volume. The real cost is operational complexity. For a handful of requests, a direct call may be simpler.
- **Real-time paths** where the caller needs the result immediately.
- **When the caller needs a per-request response/acknowledgement.** Brokers *do* ACK delivery, but the producer does not get the consumer's **result** synchronously. If you need that result, use a sync call or an explicit request-reply pattern.

> Note: the video says a message queue "does everything a load balancer does". A queue does spread **work** across consumers, but it is async and pull-based. It does not replace an L4/L7 load balancer for synchronous HTTP traffic.

## Worked example

E-commerce **order placed**:

- Publisher: checkout service emits `order.created` after DB commit.
- Subscribers (independent): inventory reservation, payment capture, recommendation model update, Slack ops alert.

If you used a **single shared queue** with competing consumers, only **one** service would see each message, which is wrong for multi-reaction events. Pub-sub (or an event bus) matches the domain.

For **heavy** work (generate PDF invoice), a subscriber often **writes to its own downstream queue** so fan-out stays fast and each service controls its retry policy.

## Trade-offs

| Benefit | Cost |
|---------|------|
| Loose coupling, add subscribers without changing publisher | Harder end-to-end tracing without correlation ids |
| Natural domain events | Risk of "event spaghetti" without schema governance |
| Scale consumers per subscription | Duplicate processing if subscriber retries, so you need idempotency |
| Replay (with logs) | Storage and retention planning |

**When not pub-sub:** strict single-worker job exclusivity (use a queue). **When pub-sub:** many services react to the same fact.

## In interviews / at work

Clarify: "Is this a **job** (one processor) or an **event** (many listeners)?" Mention **schema versioning** (Avro/JSON schema), **idempotent** handlers, and **dead-letter** paths per subscription. For high volume, discuss partitioning and backpressure (next lesson).

## Key takeaways

- Pub-sub **fans out** one event to many subscribers, while queues **compete** for one handler.
- Topics + subscriptions model domain events, and logs add **replay** and multiple consumer groups.
- Use partition keys when **per-entity order** matters. Priority queues reorder. They do not preserve order.
- Poison messages go to a **DLQ** after capped retries, and failures are reported back through logs or reports.
- Skip the broker for low-volume, real-time, or "I need the result now" calls.
- Subscribers should be fast, idempotent, and may hand off to dedicated worker queues.