---
id: M7-L01
title: Message Queue
module: M7-async-communication
clips: ["36-message-queue"]
---

# Message Queue

## Learning goals

- Explain why teams introduce a **message queue** between producers and consumers.
- Contrast synchronous request/response with **asynchronous** work handoff.
- Describe point-to-point queue semantics (one consumer per message, usually).
- Compare **strict-order FIFO**, **unordered**, and **priority** queues, and **pull** vs **push** delivery.
- Name common operational concerns: ordering, retries, poison messages, and visibility.

## Core concepts

### From the video: sync vs async work in an e-commerce order

The instructor starts with the request types a system handles before introducing queues:

- **Sync**: the caller needs an answer **now** for the system to keep working correctly.
- **Async**: the system accepts the request, but there is no hurry to respond (sometimes no response at all). The work happens in the background.

His example: someone buys a product in an online store. Three things must happen:

| Task | Sync or async? | Why |
|------|----------------|-----|
| Update **inventory** | **Sync** | If one unit is left, it must go out of stock immediately or another buyer may purchase it |
| Send **order-confirmation email** (or SMS / WhatsApp) | Async | A minute late is fine, so hand it to an email service |
| Notify the **delivery partner** | Async | Not urgent, and the delivery service owns that work |

Where he says work should stay **sync**: financial and security-sensitive operations, and **dependent** steps (you cannot email order details before the order itself is confirmed).

His **golden rule** for async: if you can **fire the request and forget about it**, make it async. That speeds up the main flow and frees it for other work. His examples are broadcasting (bulk email, live-match streams that run a few seconds behind), notifications (email, SMS, WhatsApp), and OTP delivery.

> Note: the video suggests OTP timers are ~30 s *because* delivery is async. OTP validity windows are mainly a **security** choice (how long a code stays guessable). The point that OTP *sending* can be queued still stands.

A **message queue** is middleware that buffers **messages** from **producers** until **consumers** process them. Producers do not need the consumer to be online or fast at send time, because the queue **decouples** availability, scale, and failure domains. The instructor describes it as a **buffer or broker** between two services: the e-commerce app just dumps email requests into the queue, and the queue takes responsibility for delivering them.

The video gives three reasons to put a queue between the app and the email service, instead of calling the email service directly:

1. **Holds requests** and passes them on to the consuming service(s).
2. **Handles failed calls.** If the email server is down, retrying is the queue's job, not the e-commerce app's.
3. **Handles load.** The downstream or third-party service is not flooded at the producer's pace.

```mermaid
flowchart LR
  P1[Producer API]
  P2[Producer Cron]
  Q[(Message queue)]
  C1[Worker]
  C2[Worker]
  P1 --> Q
  P2 --> Q
  Q --> C1
  Q --> C2
```

Typical motivations:

| Problem | How a queue helps |
|---------|-------------------|
| Spike traffic | Absorb bursts, and workers drain at steady rate |
| Slow downstream | API returns after enqueue, not after full job |
| Third-party rate limits | Smooth outbound calls |
| Microservice coupling | Services talk via contracts, not direct calls |

**Point-to-point** (classic queue): each message is usually processed by **one** consumer in a competing-consumer pool. Good for **jobs**: send email, resize image, settle payment async.

> Terminology: the video uses **publisher/subscriber** as synonyms for **producer/consumer**. In industry usage, "pub-sub" usually means **fan-out** (every subscriber gets its own copy), which is different from a competing-consumer queue. The next lesson covers that difference.

### From the video: how a queue hands out work

Queues **normally** follow **FIFO** (first in, first out): request 1 goes to the consumer first, then 2, then 3.

- **Strict-order FIFO.** If request 3 fails (bad payload, or the consumer is down), the queue **does not move on**. Request 4 waits even after the consumer recovers. This is **head-of-line blocking**.
- **Unordered queue.** If request 3 fails, the consumer moves on to 4, 5, and so on, and the failed message is handled separately (retry or dead-letter queue, covered in the next lesson). The system keeps flowing.
- **Priority queue.** Each message carries a priority number, and higher-priority messages are delivered first regardless of arrival order. In the instructor's example, the priorities are 10, 3, 8, 1 (1 = most important), so the delivery order is 4 → 2 → 3 → 1. Whether a smaller or larger number means "more important" is a convention you choose.

```mermaid
flowchart LR
  subgraph Strict[Strict FIFO]
    S1[msg 1 ok] --> S2[msg 2 ok] --> S3[msg 3 FAILS] -.->|blocked| S4[msg 4 waits]
  end
  subgraph Unordered[Unordered]
    U1[msg 1 ok] --> U2[msg 2 ok] --> U3["msg 3 fails: set aside for retry or DLQ"]
    U2 --> U4[msg 4 ok]
  end
```

> Note: the video calls strict ordering "not recommended at all." That is fine as a default for independent jobs. But some workloads **need** order (for example, the events of one bank account or one order). In industry, the usual approach is to keep order **per key** (FIFO message groups, partition keys) and move a poison message aside so it blocks only its own key, not the whole queue.

**Pull vs push delivery** (also from the video):

| Mode | Who starts delivery | Fits when |
|------|---------------------|-----------|
| **Pull** | The **consumer** fetches the next message when it is free | Consumers control their own pace (natural backpressure). Examples: SQS, Kafka |
| **Push** | The **queue/broker** sends messages to the consumer | Low-latency delivery. Needs flow control (prefetch limits) so slow consumers are not overwhelmed. Examples: RabbitMQ consumers, webhook-style push subscriptions |

**Message** contents: payload (JSON, protobuf), **metadata** (timestamp, correlation id, retry count), sometimes **headers** for routing. Keep payloads **small**. Store blobs in object storage and pass a reference id.

**Delivery flow (simplified):**

1. Producer sends message to queue (or exchange).
2. Broker persists (depending on config) and acknowledges producer.
3. Consumer receives message (pull or push).
4. Consumer processes and **acknowledges** (ACK) or **negative acks** (NACK) for retry.

```mermaid
sequenceDiagram
  participant API as API
  participant Q as Queue
  participant W as Worker
  API->>Q: publish(order.created)
  Q-->>API: ack
  Q->>W: deliver
  W->>W: process
  W->>Q: ACK
```

Popular systems (conceptually similar, details differ): Amazon SQS, RabbitMQ queues, Azure Service Bus queues, Google Pub/Sub with ordering keys, Kafka **consumer groups** (partition assignment acts like competing consumers).

## Worked example

**Alien Bank**: after a transfer, the API must update fraud scoring, send a push notification, and refresh the monthly statement cache. Doing all three synchronously makes transfer latency depend on the slowest partner.

Enqueue three messages (or one event consumed by three workers):

- `transfer.completed` → fraud service
- `transfer.completed` → notification service  
- `transfer.completed` → cache invalidation worker

The transfer API commits the ledger update, publishes to the queue, returns `200` in ~50 ms. If the notification provider is down, messages **accumulate** in the queue (within retention limits) instead of failing user-facing transfers.

## Trade-offs

| Benefit | Cost |
|---------|------|
| Decoupling and resilience | **Eventually consistent** downstream state |
| Elastic worker scaling | Ordering and idempotency complexity |
| Backpressure buffer | Ops: monitoring depth, DLQ, poison pills |
| Clear failure/retry boundary | Debugging across async hops harder |

Queues are a poor default when the user **must** see the result immediately (unless you pair with polling/WebSockets). They shine for **side effects** and **background work**.

## In interviews / at work

Say **what** you enqueue, **when** (after DB commit), **who** consumes, and **what happens on failure** (retry, DLQ, idempotency key). Interviewers probe: "Why not HTTP?" Answer with latency, coupling, and burst absorption. In production, alert on **queue depth**, **age of oldest message**, and consumer **error rate**.

## Key takeaways

- Message queues decouple producers from consumers in **time** and **scale**.
- Golden rule from the video: **fire-and-forget** work (emails, notifications, delivery hand-off) goes async. Critical, financial, or dependent steps (inventory decrement) stay sync.
- Strict FIFO blocks on a failing message. Unordered queues move on. Priority queues reorder by importance. Pull lets consumers set the pace, while push lets the broker drive delivery.
- Point-to-point queues suit **job** processing with competing workers.
- Enqueue **after** the transactional write you must not lose.
- Plan ACK/NACK, retries, and idempotent consumers from day one.