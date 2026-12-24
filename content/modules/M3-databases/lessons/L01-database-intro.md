---
id: M3-L01
title: Database Intro
module: M3-databases
clips: ["18-database"]
---

# Database Intro

## Learning goals

- Explain why nearly every backend architecture centers on a **database** as the source of truth.
- Distinguish **application state** (ephemeral) from **durable data** (accounts, orders, inventory).
- Place the database on a high-level diagram and name the typical read/write path through your API.
- Recognize when the database becomes the **bottleneck** versus the API or network.
- Name the two broad storage approaches, **SQL (relational)** and **NoSQL**, and the main NoSQL families.

## Core concepts

A **database** is durable storage optimized for structured queries at scale. In system design interviews and at work, the database is rarely optional: users, payments, inventory, and audit trails must survive process restarts, deploys, and machine failures.

```mermaid
flowchart LR
  Client --> API[App / API]
  API --> Cache[(Cache)]
  API --> DB[(Database)]
  Cache -.->|miss| DB
```

Most request paths are **read-heavy** or **write-heavy** depending on the product. Social feeds skew read-heavy, but payment ledgers skew write-heavy with strict correctness. Your schema and datastore choice follow that ratio, not the other way around.

**Data-intensive applications** spend most latency and cost moving bytes in and out of storage. Even "compute-heavy" services usually persist results, job status, or user metadata somewhere durable.

| Concern | What you store | Typical access pattern |
|--------|----------------|-------------------------|
| User identity | profiles, credentials | point reads/updates |
| Commerce | orders, line items | transactions, history |
| Content | posts, metadata | high read volume |
| Operations | audit logs, configs | append-mostly |

At a high level, distinguish **OLTP** (many small transactional reads/writes serving live traffic) from **OLAP** (analytics over large historical datasets). Module M3 focuses on OLTP-style stores that back online products. Warehouses and lakes come later in a career path.

### From the video

The instructor starts from the simplest picture: a **client** (web app or mobile app) talks to a **server**. If the server only keeps data in its own memory, every **restart wipes it**, so anything the user needs next time they log in must live in a **database**. Hence: most applications cannot live without one.

There are two broad approaches to storing that data:

```mermaid
flowchart TB
  Data[How do we store data?] --> SQL[SQL / RDBMS]
  Data --> NoSQL[NoSQL]
  SQL --> T[Tables, rows, columns<br/>relationships between tables]
  T --> SQLex[PostgreSQL, MySQL]
  NoSQL --> KV[Key-value]
  NoSQL --> COL[Column]
  NoSQL --> GR[Graph - nodes and edges]
  NoSQL --> DOC[Document]
  NoSQL --> NoSQLex[Cassandra, MongoDB]
```

- **SQL** means a relational database (RDBMS): data lives in tables of entities, and tables are connected through relationships.
- **NoSQL** is not one thing. The instructor's analogy: saying "SQL vs NoSQL" is like saying "**Java vs no-Java**", because "no-Java" covers many different languages. Likewise NoSQL covers key-value, column, graph, and document stores, each with different strengths.
- Whichever way you pick becomes the **foundation** of how the rest of the system stores its important data, so the choice deserves deliberate thought (lessons L05-L07).

## Worked example

**Alien Bank** (from the course case study) must keep account balances **correct** and **durable**. A user transferring credits between accounts is not satisfied if the API returns `200 OK` but only one side of the ledger persisted. That is why the bank design places a relational database (or ledger service backed by one) at the core: the DB enforces invariants that application code alone cannot guarantee under crashes.

A simple transfer flow:

```mermaid
sequenceDiagram
  participant U as User
  participant API as API
  participant DB as Database
  U->>API: POST /transfer
  API->>DB: BEGIN, debit, credit, COMMIT
  DB-->>API: OK
  API-->>U: 200 success
```

If the API crashes after debit but before credit, the transaction must **roll back**. This is a theme we develop in relational SQL and constraints lessons.

## Trade-offs

| Choice | Upside | Downside |
|--------|--------|----------|
| Single primary DB | Simple mental model, strong consistency | Vertical scale limits, failure blast radius |
| DB per service | Team autonomy, bounded schemas | Distributed transactions harder, ops overhead |
| Cache in front of DB | Lower latency, less DB load | Staleness, invalidation complexity |
| "Just use files/S3" for everything | Cheap bulk storage | Poor query ergonomics for OLTP |

## In interviews / at work

Interviewers expect you to name **what** you persist early in a design: entities, relationships, and access patterns ("read profile by id", "list orders by user sorted by time"). In production, the DB is where incidents hurt: connection pool exhaustion, slow queries, lock contention, and disk full. Mention **backups**, **replicas**, and **monitoring** even before deep dives, because that signals maturity.

Ask clarifying questions: expected QPS, data size in year one versus three, consistency requirements (can a read be stale?), and regulatory retention. Those answers steer SQL vs NoSQL later in this module.

## Key takeaways

- The database is the **system of record**. Caches and queues are optimizations around it. Server memory is lost on restart, so durable data must live in a DB.
- "SQL vs NoSQL" is like "Java vs no-Java": NoSQL is a family (key-value, column, graph, document), not a single alternative.
- Classify workloads as read- vs write-heavy and transactional vs analytical.
- Draw the API → DB path on every diagram. Transfers and ledgers need **atomic** updates.
- Bottlenecks often show up as DB latency, not CPU, so plan indexes and scaling accordingly.