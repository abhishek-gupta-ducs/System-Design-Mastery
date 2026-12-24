---
id: M3-L05
title: NoSQL Overview
module: M3-databases
clips: ["22-non-relational-database-nosql"]
---

# NoSQL Overview

## Learning goals

- Define **NoSQL** in terms of access patterns and scale, not "no SQL syntax ever."
- Contrast relational **ACID** defaults with NoSQL **availability/partition** trade-offs.
- Identify signals that a workload may outgrow a single relational primary.
- Introduce **polyglot persistence**: multiple store types in one system.

## Core concepts

**NoSQL** (non-relational) databases optimize for different shapes: flexible documents, key-value latency, wide-column throughput, or graph traversals. They emerged as teams hit **scale-out**, **schema churn**, and **latency** ceilings on a single relational node, often for specific hot paths, not entire companies abandoning SQL.

```mermaid
flowchart TB
  subgraph sql_side [Relational OLTP]
    PG[(PostgreSQL)]
  end
  subgraph nosql_side [Specialized stores]
    DOC[(Document)]
    KV[(Key-Value)]
    COL[(Column-family)]
    GRA[(Graph)]
  end
  API[Services] --> PG
  API --> DOC
  API --> KV
  API --> COL
  API --> GRA
```

Common motivations:

| Signal | Why teams reach for NoSQL |
|--------|---------------------------|
| Massive write throughput | Shard/partition-friendly designs |
| Flexible or nested records | Schema evolution without heavy migrations |
| Sub-millisecond reads | In-memory or KV semantics |
| Global distribution | Tunable consistency per region |
| Relationship traversal | Graph native queries |

NoSQL does not mean "no consistency." It means **consistency and transaction scope are often configurable** (per key, per document, per quorum). The **CAP theorem** (later modules) frames partition behavior. Operationally you still choose **SLAs** and data-loss tolerance explicitly.

**BASE** (Basically Available, Soft state, Eventually consistent) describes many eventually consistent systems. It is not a license to ignore user-visible bugs. Engineers define which reads must be linearizable and which can lag.

### From the video

**The motivating problem.** A simple blog with posts and comments in SQL quickly needs many tables: `contents` plus separate `images`, `videos`, `texts` tables (one table for all formats would grow huge), then `comments` (with a `parent_comment_id` for replies) and `users`: about **six tables** and their relationships for a basic post-and-comment feature.

**Scaling.** There are two ways to scale a database:

```mermaid
flowchart LR
  subgraph vertical [Vertical scaling]
    S1[(One server<br/>more CPU, RAM, disk)]
  end
  subgraph horizontal [Horizontal scaling]
    N1[(Server 1)]
    N2[(Server 2)]
    N3[(Server 3)]
  end
```

Vertical scaling (bigger machine) only goes so far. After that you scale horizontally across servers, and keeping relationships across tables spread over many servers becomes tedious. That motivates NoSQL.

**Three advantages the instructor lists:**

1. **Easier to scale** (especially horizontally): a self-contained document can be replicated to several servers or split into partitions on different servers.
2. **Schema-less / flexible schema:** in one `content` collection, one object has `userId` + an image URL, the next has `userId` + text, a third has `userId`, `heading: "Java"`, and `description`: different fields and different counts in the same collection.
3. **Fewer relationships to manage:** each record stands on its own, like a key-value pair. Key `course_id` can hold just a name, a full object, or a course with **nested lessons**, which themselves nest **comments**, a structure that would need several tables and joins in SQL.

**Real-world examples cited:** Netflix → Apache Cassandra (user activity), Amazon → DynamoDB, Facebook/Meta → HBase (messaging, large-scale storage), Uber → MongoDB (flexible, real-time data), Twitter/X → Redis (caching and timelines). Treat these as illustrations: companies run many databases and change them over time (Meta, for example, later moved Messenger storage off HBase, and Uber is better known for its own MySQL-backed stores, Schemaless and Docstore).

**When to pick which (video's rule of thumb):**

| Pick SQL when... | Pick NoSQL when... |
|----------------|------------------|
| Payments and transactions | You need massive scale |
| Consistency matters more than availability | Availability and scalability matter more than strict consistency |
| Schema is stable and relationships must be exact | Data is unstructured or the shape varies |

**Corrections and nuance:**

- **"NoSQL is faster than SQL"**: the video argues NoSQL is faster by nature because you read one document instead of traversing joined tables. That is only true **for the access pattern the data was modeled for**. A key lookup on an indexed PostgreSQL table is also sub-millisecond, and a NoSQL query outside its designed pattern (e.g. a cross-partition scan) can be far slower than an indexed SQL join.
- **"SQL can't change columns"**: SQL tables can be altered (`ALTER TABLE ADD COLUMN`), but the real cost is coordinated migrations on large tables. PostgreSQL's `JSONB` and MySQL's `JSON` columns also offer flexible fields inside a relational DB.
- **"Schema-less"** really means **schema-on-read**: the schema still exists, it just lives in your application code instead of being enforced by the DB.
- Many NoSQL stores now offer transactions (MongoDB multi-document, DynamoDB transactions), and SQL databases can scale horizontally (read replicas, sharding, distributed SQL like Spanner/CockroachDB). The table above is a starting heuristic, not a law.

## Worked example

A social app keeps **user profiles and billing** in PostgreSQL (ACID, reports, constraints) but stores **session tokens** in Redis (KV, TTL) and **activity feeds** in a document or wide-column store tuned for partition keys by user id. That is **polyglot persistence**: one database rarely wins every access pattern.

Alien Bank would not move core ledger balances to a eventually consistent KV for convenience, but it might cache exchange-rate lookups or rate-limit counters in Redis with clear staleness bounds.

## Trade-offs

| Choice | Upside | Downside |
|--------|--------|----------|
| Stay on SQL longer | Joins, transactions, mature ops | Vertical scale, migration pain at huge scale |
| NoSQL for hot path | Targeted performance | Data duplication, sync pipelines |
| Eventual reads | Availability under partitions | User sees stale UI, harder debugging |
| Single giant NoSQL | Fewer moving parts | Wrong model for relational invariants |

## In interviews / at work

Avoid "SQL is old, NoSQL is modern." Instead: **access patterns**, **consistency needs**, **query flexibility**, and **operational maturity**. Name what must never be wrong (ledger) vs what can lag (view counts).

Ask: Do we need multi-row transactions? Ad-hoc analytics? Flexible nested blobs? Global write rate? Those answers narrow the store class (next lesson).

## Key takeaways

- NoSQL is a family of models chosen for specific scale and shape, not a wholesale SQL replacement.
- The video's three NoSQL advantages: easier horizontal scaling, flexible (schema-on-read) structure, and self-contained records with nesting instead of many relationships.
- NoSQL is fast for the access pattern it was modeled for, not universally faster than SQL.
- Polyglot persistence is normal: right store per bounded context.
- Consistency is a product decision, so document it per entity.
- Ledgers and relational invariants usually stay relational unless architecture is explicit.