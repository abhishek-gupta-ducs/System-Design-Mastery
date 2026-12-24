---
id: M3-L07
title: Indexing & Choosing SQL vs NoSQL
module: M3-databases
clips: []
---

# Indexing & Choosing SQL vs NoSQL

## Learning goals

- Explain how **indexes** accelerate reads and tax writes/storage.
- Design **single-column**, **composite**, and **covering** indexes for real queries.
- Apply a practical **decision framework** for SQL vs NoSQL in interviews and at work.
- Spot anti-patterns: indexing everything, wrong column order, ignoring selectivity.

## Core concepts

An **index** is a auxiliary data structure (commonly **B-tree** in Postgres/MySQL) that lets the engine find rows without scanning the full table.

```mermaid
flowchart LR
  Q[Query with WHERE / JOIN]
  Q -->|index seek| IDX[(Index)]
  IDX --> Few[Few row lookups]
  Q -->|no useful index| Full[Full table scan]
```

Without a matching index, `WHERE user_id = 9` on a billion-row table reads every page: **O(n)**. With `INDEX(user_id)`, lookup is roughly **O(log n + k)** for matching rows.

**Composite index** `(tenant_id, created_at)` supports:

- `WHERE tenant_id = ?` (prefix rule)
- `WHERE tenant_id = ? AND created_at > ?`

It generally does **not** help `WHERE created_at > ?` alone, because column order matches filter selectivity left-to-right.

**Covering index** includes all columns the query projects, enabling **index-only scans** (no heap fetch), which is powerful for hot read paths if you accept write amplification.

| Effect | Reads | Writes |
|--------|-------|--------|
| Add index | Faster selective queries | Slower inserts/updates, more disk |
| Too many indexes | Planner confusion, cache pressure | Heavy maintenance |
| Wrong index | No benefit, still pays write cost | Wasted |

NoSQL systems index differently (secondary indexes in DynamoDB, MongoDB compound indexes) but the **trade-off is the same**: accelerate a query shape you can name.

### Choosing SQL vs NoSQL

Use a checklist, not a slogan:

1. **Consistency & transactions:** Multi-row invariants? → Relational SQL (or strongly consistent store with explicit transaction API).
2. **Query flexibility:** Ad-hoc joins, reporting, unpredictable filters? → SQL.
3. **Access pattern:** Fixed key lookups at huge scale? → KV/wide-column.
4. **Schema volatility:** Nested documents with rare cross-entity queries? → Document.
5. **Traversal:** Relationship hops are the product? → Graph.
6. **Team & ops:** Can you run Cassandra/Redis well? Managed services reduce but do not remove modeling work.

```mermaid
flowchart TD
  Start[New dataset decision]
  Start --> Q1{Multi-row ACID required?}
  Q1 -->|Yes| SQL[(Relational SQL)]
  Q1 -->|No| Q2{Query by key only?}
  Q2 -->|Yes| KV[(Key-Value)]
  Q2 -->|No| Q3{Nested docs, few joins?}
  Q3 -->|Yes| DOC[(Document)]
  Q3 -->|No| Q4{Massive writes per partition?}
  Q4 -->|Yes| COL[(Column-family)]
  Q4 -->|No| Q5{Graph traversal core?}
  Q5 -->|Yes| GRA[(Graph)]
  Q5 -->|No| SQL
```

Hybrid designs are normal: SQL as source of truth, KV/cache for hot reads, search index (Elasticsearch) for full text, with each sync path documented.

## Worked example

Alien Bank transaction history UI: `SELECT * FROM txn WHERE account_id = ? ORDER BY created_at DESC LIMIT 50;`

Index: `(account_id, created_at DESC)`, which matches filter + sort, avoids filesort on large histories.

Choosing store for **rate limit counters** at the API edge: DynamoDB or Redis with TTL beats Postgres row-level lock contention, **but** limits are not financial ledger, so loss/repair strategy differs.

Interview sound bite: "PostgreSQL for accounts and transfers, Redis for session and rate limits. We accept eventual consistency on limits but not on balances."

## Trade-offs

| Choice | Upside | Downside |
|--------|--------|----------|
| Index every filter column | Broad read speed | Write storms, storage |
| Skip indexes early | Fast dev | Production fire drill |
| NoSQL to skip schema | Velocity | Re-implement constraints in code |
| SQL only | One query language | May need sharding later |

## In interviews / at work

When recommending indexes, cite **exact queries** from the API. Mention `EXPLAIN`, slow-query logs, and p95 SLOs. For SQL vs NoSQL, write a two-column table: entity, store, consistency, reason.

On-call tip: sudden CPU on DB often traces to **new unindexed query** or **cardinality estimate drift**, not always "we need more servers."

## Key takeaways

- Indexes trade write cost and storage for read latency on known query shapes.
- Composite index column order must match how filters run in production.
- Choose SQL vs NoSQL from transactions, query patterns, and scale, not religion.
- Hybrid architectures are standard, so name sync and consistency per path.