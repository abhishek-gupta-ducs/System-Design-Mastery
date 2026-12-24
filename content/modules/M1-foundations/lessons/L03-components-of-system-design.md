---
id: M1-L03
title: Components of System Design
module: M1-foundations
clips: ["05-components-of-system-design"]
---

# Components of System Design

## Learning goals

- Name the video's seven core components (database, application code/APIs, client, cache, load balancer, message queue, monitoring & logs) and why each layer exists.
- Name the wider set of **building blocks** in distributed systems and what problem each solves.
- Place components correctly in a request path vs async path.
- Avoid "resume-driven architecture". Every box should trace to a requirement or NFR.

## Core concepts

### The video's seven components

The video builds the component list from the inside out, starting from the observation that every app you use (WhatsApp, Snapchat, Instagram, YouTube, LinkedIn, Netflix, Amazon, Flipkart) shows you **data** in four broad forms: **image, video, audio, text**. Data is at the core of every system. Everything else exists to store it and deliver it the way users expect.

| # | Component | Why it exists (video's reasoning) |
|---|-----------|-----------------------------------|
| 1 | **Database** (drawn as a cylinder) | Store large amounts of data and retrieve it. Two families: **SQL** and **NoSQL**, each with many products. |
| 2 | **Application code / APIs** | If every user knew SQL and the schema, they could query the DB directly, but that is unrealistic (a LinkedIn page may join many tables). App code **hides DB complexity** and exposes **endpoints** (e.g., a `GET` URL that lists students) for insert, update, read, delete. Logic and data are now separate, connected over IP/TCP/HTTP. |
| 3 | **Client application** | Even calling APIs with JSON is too hard for normal users, so a client (mobile app, web app, even an **ATM**) sits in front of the app code. The app code runs on a **server**, and other servers can call the same APIs. |
| 4 | **Cache** | DB calls are heavy (e.g., a query touching 12 tables). Frequently used data is kept in a cache so we skip the DB. When to add/evict entries is a strategy covered later. |
| 5 | **Load balancer** | With several servers, the client shouldn't decide where to go. The LB (1) checks server **health** and (2) **divides requests** across servers. |
| 6 | **Message queue / broker** | One operation (placing an order) triggers many tasks: inventory update, order processing, delivery vendor, SMS/email notification. Waiting on each is wasteful, so the order service drops the request in a queue and moves on. The queue stores requests, delivers them (e.g., to the SMS service) and handles **retries/failures**. |
| 7 | **Monitoring & logs** | With many components, you must know whether the LB is healthy, whether app code throws errors (with stack traces to reproduce locally), and whether a new feature broke an old one. |

```mermaid
flowchart LR
  CL[Client: mobile / web / ATM] --> LB[Load balancer]
  LB --> S1[Server 1: app code + APIs]
  LB --> S2[Server 2: app code + APIs]
  S1 --> CA[(Cache)]
  S2 --> CA
  S1 --> DB[(Database: SQL / NoSQL)]
  S2 --> DB
  S1 --> MQ[Message queue]
  MQ --> SMS[SMS / email service]
  MON[Monitoring and logs] -.-> LB
  MON -.-> S1
  MON -.-> S2
  MON -.-> DB
```

**Synchronous vs asynchronous (from the message-queue example):**

- **Synchronous:** the order service calls the SMS service and **waits** for "message sent" before continuing.
- **Asynchronous:** the order service says "send this message to this number" and **moves on** without waiting. A message queue sits in the middle for this style.

The simplest version (client → app code → database) is what most college projects (a to-do app, a basic chat app) look like. Every other component is added in response to a specific pain: slow DB → cache, many servers → load balancer, slow side tasks → queue, many moving parts → monitoring.

> **Precision note:** the video describes the queue as "sending requests one by one" to the consumer. Real brokers often deliver in parallel to multiple consumers, and ordering is only guaranteed within a partition/queue. The core idea (**store the request, deliver it later, retry on failure**) is what matters here.

### The wider production picture

A production system is rarely one program. It is a graph of **clients**, **edge**, **compute**, **data**, **messaging**, and **observability** pieces. Interviewers expect you to know these names and when **not** to add them.

```mermaid
flowchart TB
  subgraph edge [Edge]
    DNS[DNS]
    CDN[CDN]
    WAF[WAF / DDoS protection]
  end
  subgraph traffic [Traffic management]
    LB[Load balancer]
    GW[API gateway]
  end
  subgraph compute [Compute]
    SVC[Stateless services]
    WORK[Workers / consumers]
  end
  subgraph data [Data plane]
    SQL[(SQL)]
    NOSQL[(NoSQL)]
    CACHE[(Cache)]
    OBJ[Object storage]
    SEARCH[Search index]
  end
  subgraph async [Async]
    MQ[Message queue / log]
    SCHED[Scheduler / cron]
  end
  subgraph ops [Operability]
    LOG[Logging]
    MET[Metrics]
    TRACE[Tracing]
  end
  DNS --> CDN --> WAF --> LB --> GW --> SVC
  SVC --> CACHE
  SVC --> SQL
  SVC --> NOSQL
  SVC --> MQ
  MQ --> WORK
  WORK --> SQL
  SVC --> LOG
  SVC --> MET
  SVC --> TRACE
```

| Component | Primary job | Typical mistake |
|-----------|-------------|-----------------|
| **DNS** | Name → IP/routing | Forgetting TTL and failover |
| **CDN** | Cache static/media at edge | Caching personalized API as static |
| **Load balancer** | Spread traffic, health checks | No sticky sessions when needed, or using them when harmful |
| **API gateway** | Auth, rate limits, routing | Putting all business logic in the gateway |
| **Stateless service** | Business logic, orchestration | Storing session state only in memory on one pod |
| **Cache** | Cut read latency and DB load | Cache-as-source-of-truth for money |
| **SQL DB** | Transactions, relations, constraints | Single giant table without indexes |
| **NoSQL** | Scale-out, flexible models, low-latency KV/doc | Using it when you need cross-row transactions |
| **Message queue / log** | Decouple, buffer, replay | No poison-message or DLQ strategy |
| **Object storage** | Durable blobs (images, backups) | Millions of tiny files without lifecycle rules |
| **Search index** | Full-text / faceted search | Treating index as system of record |

**Data flows** matter: **synchronous** path (user waits) should stay short, while the **asynchronous** path handles email, indexing, analytics, batch settlement.

## Worked example

**Alien Bank: account history page**

1. Mobile app → DNS → CDN (static assets only) → regional LB → **Account API**.
2. API checks **auth** (gateway or dedicated service).
3. **Cache** lookup for "last 20 transactions" summary key `acct:{id}:tx:20`.
4. On miss: query **read replica** of ledger DB, then populate cache with short TTL.
5. No queue on this read path unless you prefetch notifications separately.

**Transfer** (write path): API → **primary DB** transaction → publish to **queue** → notification worker.

You explained *why* CDN is absent on transfer POST and *why* queue appears after commit.

## Trade-offs

| Pattern | When it fits | When to skip |
|---------|--------------|--------------|
| Microservices | Independent scale/deploy, large org | Tiny team, unclear boundaries |
| Monolith modular | Early product, fast iteration | Extreme scale on one binary |
| Dedicated cache | Read-heavy, tolerable staleness | Strong read-your-writes everywhere |
| Separate search index | Complex queries on text | Simple primary-key lookups only |

Adding Kafka on day one because "Netflix uses it" fails the trade-off test unless you have clear async volume and consumers.

## In interviews / at work

**Interviews:** Label each box in one sentence. Tie LB + multiple API instances to **availability** and **horizontal scale**. Mention **health checks** and **stateless** replicas.

**At work:** Architecture diagrams should include **failure domains** (what happens if Redis dies?) and **ownership** (SRE on LB, product team on API). Reference real SLOs on gateways and databases.

Depth order when time is short: requirements → core API + primary store → cache or read path if read-heavy → async if mentioned → monitoring last but do not omit entirely.

## Key takeaways

- The video's core seven: **database, application code/APIs, client, cache, load balancer, message queue, monitoring & logs**, with data (image, video, audio, text) at the center.
- Each layer exists to hide complexity or remove a bottleneck from the layer below it.
- Components are **tools for requirements**, not checklist stickers.
- Separate **sync user path** from **async enrichment**.
- Name the usual suspects (DNS, LB, cache, DB, queue, observability) and know their failure modes.