---
id: M1-L02
title: Designing Alien Bank
module: M1-foundations
clips: ["04-designing-alien-bank"]
---

# Designing Alien Bank

## Learning goals

- Retell the video's **Alien Bank** story (one cash counter, five issues) and map each fix to a system design concept.
- Explain **code optimization**, **vertical scaling**, **horizontal scaling**, a **centralized database**, and a **load balancer** in plain language.
- Carry the same thinking into a modern digital bank: requirements, HLD, and where a naïve design breaks.

## Core concepts

In the video, **Alien Bank** is deliberately *non-technical*: a physical bank branch with a **single cash counter** and a **cashier**. The point is to discover system design concepts through everyday problems before touching any technology.

**Customer flow cycle (the "core functionality"):**

1. Customer visits the counter.
2. Customer withdraws or deposits money.
3. Cashier hands over a receipt.
4. Transaction done, customer leaves.

```mermaid
flowchart LR
  CUS[Customers in queue] --> CASH[Cashier at cash counter]
  CASH --> R[Receipt]
```

### The five issues and their fixes

| # | Issue in the bank | Fix in the story | Time per customer | System design concept |
|---|-------------------|------------------|-------------------|------------------------|
| 1 | Process is slow: 10 min/customer → only **6 customers/hour** | Train the cashier to count cash faster and type receipts faster (no new resources) | 10 → **5 min** (50% better) | **Improve code quality**: better algorithms (DSA), cleaner low-level design (LLD) |
| 2 | Customer count keeps growing, and the cashier is already at peak skill | Upgrade the **counter**: bigger desk, **cash counting machine**, **pre-filled forms** so the cashier needn't ask what each customer wants | 5 → **3 min** | **Vertical scaling**: upgrade the same server, which has a hard upper limit |
| 3 | Still one counter: the **10th customer waits 27 min** for 3 minutes of work, and cashier and counter are maxed out | Add **cash counter 2** | - | **Horizontal scaling**: add more servers |
| 4 | Each counter keeps its own records, unsynced: counter 2 doesn't know the customer, and money withdrawn at counter 1 can be **withdrawn again** at counter 2 | Both counters read/write one **centralized database** | - | **Shared/central data store** (data discrepancy → consistency) |
| 5 | The gate is next to counter 1, so most customers queue there while counter 2 sits idle (**underutilized counter**) | A **middleman** checks each counter's load and directs the next customer, and if counter 1 breaks, sends everyone to counter 2 | - | **Load balancer**: health checks + even distribution |

The middleman example from the video: counter 1 has 10 people, counter 2 has 5, so new arrivals go to counter 2 until both reach 11. Then the middleman keeps balancing. If counter 1 is down "on some fine day," all traffic goes to counter 2 until it is fixed.

### Mapping the bank to software

| Bank | System |
|------|--------|
| Customers | **Requests** |
| Queue of customers | **Traffic** |
| Cash counter | **Server** |
| Cashier doing the work | **Application code** |
| Shared ledger / records | **Centralized database** |
| Middleman | **Load balancer** |

```mermaid
flowchart LR
  REQ[Requests / traffic] --> LB[Load balancer - middleman]
  LB --> S1[Server 1 - counter 1]
  LB --> S2[Server 2 - counter 2]
  S1 --> DB[(Centralized database)]
  S2 --> DB
```

**Load balancer's two jobs (as stated in the video):** check whether servers are **healthy**, and **distribute requests** across them.

> **Precision note:** the video says the cashier's training is "improving code quality." In practice that step is **performance optimization** (better algorithms, fewer wasted operations). It is always worth doing first because it is the cheapest, but it does not add capacity once the code is efficient. Also note that "centralized database" here means *one logical source of truth*. The video mentions it can be implemented as a single central DB **or** a distributed database architecture.

### Why the order matters

The story escalates from cheapest to most complex fix: **optimize code → scale up → scale out → share state → balance load.** Each new step is triggered by hitting the limit of the previous one, which is exactly how real systems evolve. Notice also that horizontal scaling *created* two new problems (unsynced data, uneven load), so adding servers is never "free."

## Worked example

### Part A: Replay the story with numbers

- 1 counter at 10 min/customer = 6 customers/hour.
- After training (5 min) = 12/hour. After counter upgrade (3 min) = 20/hour.
- With 10 people in line and one counter at 3 min each, the 10th waits 9 × 3 = **27 min**.
- With two balanced counters, that same 10th customer waits roughly 4 × 3 = **12 min**. Add counters as the queue grows.

### Part B: Taking it further with Alien Bank as a digital bank

The video stops at the physical branch. In interviews, the same name is often reused for a mid-sized neobank: mobile/web clients, accounts, transfers, history. The same concepts reappear, plus a few banking-specific ones.

**Typical functional scope:** log in, view balance and recent transactions, transfer money between accounts, and idempotent transfers (retries must not double-debit: this is issue 4's "withdraw twice" problem in software form).

**Typical non-functional hints:** strong consistency for balances, durability of committed transfers, high read availability, auditability, and latency targets (e.g., reads p99 < 200 ms).

```mermaid
flowchart LR
  subgraph clients [Clients]
    WEB[Web app]
    MOB[Mobile app]
  end
  LB[Load balancer]
  API[Transfer & account API]
  AUTH[Auth service]
  LEDGER[(Ledger DB)]
  CACHE[(Read cache)]
  MQ[Message queue]
  subgraph async [Async workers]
    NOTIFY[Notifications]
    FRAUD[Fraud scoring]
    ANALYTICS[Analytics]
  end
  WEB --> LB
  MOB --> LB
  LB --> API
  API --> AUTH
  API --> LEDGER
  API --> CACHE
  API --> MQ
  MQ --> NOTIFY
  MQ --> FRAUD
  MQ --> ANALYTICS
```

**Ledger** is the source of truth: append-only **transactions** (debit/credit lines) per account, not a single mutable balance column updated without history.

**Clarify requirements (example answers):**

| Question | Example answer |
|----------|----------------|
| Daily active users? | 5M DAU, 50M registered |
| Transfers per day? | 20M/day (~230 TPS average, ~2k TPS peak) |
| Consistency? | Balance always correct, no double spend |
| External transfers? | Phase 2. Design internal first |

**Transfer happy path:**

1. Client sends `POST /transfers` with an `Idempotency-Key`.
2. API checks auth, limits, and the idempotency record.
3. One DB transaction: debit source, credit destination, insert immutable ledger rows, store idempotency outcome.
4. Return `201` and publish `TransferCompleted`.
5. Workers send notifications and run fraud checks asynchronously.

**Scaling pressures:**

| Pressure | Symptom | Direction |
|----------|---------|-----------|
| Read-heavy dashboards | DB CPU on balance queries | Cache, read replicas |
| Write peaks | Row-lock contention on hot accounts | Shard by account, per-account ordering |
| Global users | Latency to one region | Multi-region reads, usually single primary for ledger writes |
| Compliance | Slow audits | Immutable log, export to warehouse |

## Trade-offs

| Choice (story → software) | Pros | Cons |
|---------------------------|------|------|
| Optimize code first | Cheapest, no new infra | Hits a ceiling quickly |
| Vertical scaling | Simple, no data sync issues | Hardware ceiling, single point of failure, cost grows steeply |
| Horizontal scaling | Near-linear capacity, survives one server failing | Needs shared state + load balancing |
| Central database | One source of truth, no double withdrawal | Can become the next bottleneck / single point of failure |
| Load balancer | Even load, routes around failures | Another component to run (and make redundant) |
| Sync fraud check (digital bank) | Blocks bad transfers upfront | Higher latency, vendor coupling |

## In interviews / at work

Use the Alien Bank story as a **narrative spine** when explaining scaling: "first I'd profile and optimize, then scale up until it's uneconomical, then scale out behind a load balancer with shared state." Interviewers like hearing *why* each step is triggered.

For banking-shaped prompts say aloud: **"Money movement is the critical section."** Mention idempotency, transaction boundaries, and what happens when a client retries.

Common mistakes: scaling out without addressing shared state (the "withdraw twice" bug), forgetting load balancer health checks, and caching balances with long TTLs.

## Key takeaways

- Alien Bank's five issues map to **code optimization → vertical scaling → horizontal scaling → centralized database → load balancer**.
- Customers = requests, queue = traffic, counter = server, cashier = application code, middleman = load balancer.
- Vertical scaling has a hard limit. Horizontal scaling needs shared data and load balancing.
- In a digital bank, the "withdraw twice" problem becomes **idempotency + transactional ledger**.
