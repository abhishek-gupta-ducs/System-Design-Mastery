---
id: M6-L01
title: Distributed Databases
module: M6-distributed-data
clips: ["30-distributed-databases"]
---

# Distributed Databases

## Learning goals

- Explain why a single database node stops scaling and when distribution becomes necessary.
- Name the two classic scaling axes: **replication** and **partitioning** (sharding).
- Place a distributed database in a typical system architecture and list failure modes you must plan for.
- Use correct vocabulary for interviews (leader, replica, shard, quorum) without overclaiming.

## Core concepts

A **distributed database** stores data on **multiple nodes** connected by a network. Motivations are familiar from non-functional requirements:

| Driver | Single-node limit | Distribution helps by... |
|--------|-------------------|-------------------------|
| Data volume | Disk/RAM ceiling | Splitting data across shards |
| Read throughput | One machine's IOPS | Read replicas |
| Write throughput | Single writer bottleneck | Sharding + parallel writers |
| Availability | Single point of failure | Replicas and failover |
| Latency | Far from users | Geo-distributed replicas |

```mermaid
flowchart TB
  App[Application tier]
  App --> LB[Load balancer / proxy]
  LB --> P1[(Shard / partition A)]
  LB --> P2[(Shard / partition B)]
  LB --> P3[(Shard / partition C)]
  P1 --> R1[(Replica of A)]
  P2 --> R2[(Replica of B)]
```

**Single-node database**: simpler transactions, strong consistency by default, easier ops. **Distributed database**: horizontal scale and fault tolerance, but **partial failures** are normal (network partitions, slow nodes, clock skew, split-brain risk).

Important mindset: distribution does not remove complexity. It **moves** complexity to coordination, consistency, and operations. Many systems stay on one primary Postgres until metrics force a change, and that is good engineering, not timidity.

**Shared-nothing** architectures dominate at scale: each node owns its slice of data and CPU, and coordination happens over the network (often with consensus algorithms under the hood).

**Distributed ≠ NoSQL.** You can shard Postgres/Citus, use MySQL replicas, or run Spanner/DynamoDB. The pattern is "multiple machines acting as one logical store," not a brand.

### From the video: why one database stops being enough

The instructor picks up right after load balancers: once app servers are spread across regions, the database becomes the next thing to scale.

- **Storage runs out.** Whether you have 100 GB or 100 TB, data keeps growing, and eventually you **cannot expand the database vertically** any more, so you have to add more databases.
- **One DB serving many regions.** With a US server and an India server both writing into a single database, things work while users and traffic are small, but as users, traffic and data grow it becomes hard to serve both from one place.
- **Split by region.** One option is to segregate data: an India database serving the India server and a US database serving the US server. Requests get faster and each database is easier to maintain. Here the two databases hold **different** data.
- **Same data, many copies.** More commonly, several servers in the *same* region are backed by multiple databases holding the **same** data, because if a single database fails there is nowhere to recover the data from. Extra copies also spread load and reduce latency.

```mermaid
flowchart LR
  subgraph split [Different data per DB]
    US[US server] --> DBUS[(US DB)]
    IN[India server] --> DBIN[(India DB)]
  end
  subgraph copy [Same data on many DBs]
    S1[India server 1] --> DB1[(DB copy 1)]
    S2[India server 2] --> DB2[(DB copy 2)]
    DB1 -. copy .-> DB2
  end
```

These two ideas get names: **replication** copies data from one database to another so that if DB 1 fails you can still read from DB 2 (and if DB 1 is overloaded, requests can be redirected to DB 2). **Partitioning** divides the data so one part lives on one database and another part elsewhere, so each request is served by the database that owns its data. The next lessons cover each in turn.

## Worked example

Alien Bank grows from one region to three. Account balances must stay correct, but read-heavy dashboards tolerate seconds of lag.

- **Phase 1:** Primary + read replicas in one region. Replicas serve analytics, and transfers still go to primary.
- **Phase 2:** Customer data partitioned by `customer_id % N` when primary disk hits 80%. Each shard has its own replica set.
- **Phase 3:** Cross-region replicas for disaster recovery, with explicit **RPO/RTO**. Failover may mean brief unavailability or controlled promotion.

At each phase you name what is **authoritative**, what can be **stale**, and what happens when a node dies mid-transfer.

## Trade-offs

| Gain | Price |
|------|-------|
| Horizontal scale | Harder correctness guarantees |
| Higher availability | Replication lag, conflict handling |
| Geographic placement | Consistency vs latency |
| Fault isolation per shard | Cross-shard queries and transactions are expensive |

**When to distribute:** measured pain (disk, QPS, HA mandate), not because diagrams look impressive.

**When to defer:** team lacks runbooks, domain needs rich cross-row transactions, or data still fits one node comfortably.

## In interviews / at work

Start with: volume, read/write ratio, consistency needs, and uptime target. Then say whether you need **replication**, **partitioning**, or both. Mention **failure domains** (rack, AZ, region). Senior signal: "We'd keep one writer per shard and route by key," not "we'll use a distributed DB so it scales."

In production: monitor lag, disk per shard, hot keys, failover drills, and backup restore per partition.

## Key takeaways

- Distributed databases exist to beat **size**, **traffic**, and **failure** limits of one machine, because vertical scaling eventually runs out.
- Region-based splitting (US DB vs India DB) is partitioning, while keeping identical copies for recovery and load is replication.
- **Replication** copies data and **partitioning** splits it. Most large systems use both.
- Partial failure is the default case, so design assumes nodes and networks fail independently.
- Choose distribution when requirements and metrics demand it, with explicit consistency and failover stories.