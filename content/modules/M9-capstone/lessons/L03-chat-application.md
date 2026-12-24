---
id: M9-L03
title: Chat Application Design
module: M9-capstone
clips: []
---

# Chat Application Design

## Learning goals

- Design **1:1 and group** messaging with delivery semantics interviewers care about.
- Compare **polling, long polling, WebSockets, and SSE** for real-time delivery.
- Plan **storage, sync, and fan-out** for online and offline users.

## Core concepts

Chat systems combine:

- **Session layer**: who is connected where (WebSocket gateways).
- **Messaging layer**: accept, order, persist, fan-out messages.
- **Sync layer**: clients catch up with history and incremental updates.

Distinctions to state early: **1:1** vs **group** vs **channels**, **online** vs **offline** delivery, and **at-most-once** vs **at-least-once** (with client dedup).

## Worked example

### Requirements

**Functional**

| Feature | Scope |
|---------|--------|
| 1:1 chat | Send text, images (metadata + blob URL), read receipts optional |
| Group chat | Up to 500 members: create, invite, leave |
| History | Scroll back, search within conversation (phase 2) |
| Presence | Online / last seen |
| Push | Notify offline users (mobile) |

**Non-functional**

| Attribute | Assumption |
|-----------|------------|
| DAU | 50M, 10M concurrent connections peak |
| Messages | 10B/day (~115k msg/s avg, **500k/s** peak) |
| Latency | Deliver to online recipient p99 &lt; 300 ms |
| Durability | Messages never lost once ACKed to sender |

### Estimates

| Metric | Notes |
|--------|--------|
| Storage | 10B × 200 B avg ≈ **2 TB/day**, partition by `conversation_id` + time |
| Connections | 10M sockets → **thousands of gateway pods**, ~10-50k conn/pod |
| Fan-out | Group of 500 × 500k grp msg/s worst case, so need **caps** and batching |

### High-level design

```mermaid
flowchart TB
  subgraph clients [Clients]
    M1[Mobile]
    M2[Web]
  end
  GW1[WS gateway]
  GW2[WS gateway]
  LB[Connection LB sticky]
  MSG[Messaging service]
  ROUTE[Router / presence]
  MQ[Message queue / log]
  DB[(Message store)]
  META[(User & conv metadata SQL)]
  BLOB[(Object storage media)]
  PUSH[Push notification service]
  M1 --> LB --> GW1
  M2 --> LB --> GW2
  GW1 --> MSG
  GW2 --> MSG
  MSG --> ROUTE
  MSG --> MQ
  MSG --> DB
  MSG --> META
  MSG --> BLOB
  ROUTE --> GW1
  ROUTE --> GW2
  MSG --> PUSH
```

**Send flow (1:1):** Client sends via WebSocket to **gateway**. **Messaging service** validates membership, assigns `message_id` (time-ordered UUID or Snowflake), **persists** append-only row, publishes to **router** with recipient user ids. Router looks up **which gateway** holds recipient connection and forwards payload. Sender gets ACK with `message_id`.

**Offline:** Persist first. A **push** worker triggers APNS/FCM, and on open app, client **syncs** `since cursor`.

**Group:** Persist once, then **fan-out** via per-member inbox pointers or **read from shared conversation log** (preferred for large groups, since clients read same stream).

### Deep dives

**1. Message ordering**  
Per-conversation **total order** via single partition key (`conversation_id`) in log. Cross-conversation order irrelevant. Show **client-side** reconciliation for duplicate deliveries (idempotent `message_id`).

**2. Presence**  
Heartbeats to gateway → aggregate in **Redis** `user_id → gateway_id, expiry`. TTL marks offline.

**3. Storage model**  
Table keyed `(conversation_id, message_id)` or time bucket. Hot recent tail cached. Media in **object storage**, and DB stores URL + metadata.

**4. Sync API**  
`GET /conversations/{id}/messages?after={cursor}&limit=50` for backfill, and live via WebSocket.

**5. Scale limits**  
Megagroups (&gt;100k) → shift to **channel** model (Module-style feed fan-out). Cap group size for v1.

## Trade-offs

| Choice | Pros | Cons |
|--------|------|------|
| WebSockets | Full duplex, efficient | Stateful gateways, sticky LB |
| Long polling | Simpler infra | Higher latency, more load |
| Fan-out on write | Fast read for recipients | Explodes for large groups |
| Fan-out on read (log) | Cheap writes | Heavier read for inactive members |
| Cassandra/Dynamo | Write scale | Complex queries |

## In interviews / at work

Clarify **1:1 vs group** and **max group size**. Say **persist then deliver** for durability.

**Rubric:** Connection layer separate from storage, message IDs and ordering, offline push + sync, fan-out strategy, no single DB for all websocket fan-out.

Mistakes: no persistence before ACK, broadcasting groups by naive N inserts, ignoring sticky sessions.

## Key takeaways

- **Gateway (stateful) + stateless messaging service + append-only store** is the standard pattern.
- **Conversation-scoped ordering** and **idempotent message IDs** handle retries.
- Group chat fan-out must match **member count**: shared log beats per-user copies for large rooms.