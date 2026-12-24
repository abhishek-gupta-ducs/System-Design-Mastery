---
id: M6-L02
title: Replication
module: M6-distributed-data
clips: ["31-replication"]
---

# Replication

## Learning goals

- Define **replication** and distinguish it from partitioning.
- List reasons teams replicate: availability, read scale, geo proximity, disaster recovery.
- Describe leader/follower mental model and read-your-writes expectations.
- Identify operational concerns: lag, failover, and backup topology.

## Core concepts

**Replication** keeps **copies** of the same data on multiple nodes. Clients still address one **logical** dataset, and the database or middleware routes reads and writes.

```mermaid
flowchart LR
  W[Writes] --> L[(Leader / primary)]
  L -->|replication stream| F1[(Follower 1)]
  L -->|replication stream| F2[(Follower 2)]
  R[Reads] --> F1
  R --> F2
  R --> L
```

**Why replicate?**

1. **Availability**: if primary fails, promote a replica (with caveats).
2. **Read scaling**: followers serve read traffic, while the writer stays single in leader-follower.
3. **Low-latency reads**: replicas near users (accept staleness on reads).
4. **Disaster recovery**: off-site replica for region loss.

### From the video: four reasons to keep copies

The instructor frames replication as "keeping a copy of the data" and gives four reasons, in this order:

1. **Remove the single point of failure**: if one database fails, another copy keeps the system working instead of collapsing.
2. **Availability**: data in multiple databases (and multiple data centers) means the system as a whole stays up more often.
3. **Performance through locality**: a copy placed in each region keeps data close to the servers there, so it is retrieved faster.
4. **Read throughput**: if one database serves ~10,000 read requests/second, two databases with the same data can serve roughly **2×** that.

> **Note:** the 2× figure is the ideal case for **reads** only. Writes do not scale this way in leader-follower replication (every copy still has to apply every write), and real gains are a bit lower because of replication overhead and uneven load. To scale writes or data size you need partitioning (Lesson 4).

Replication is **not** a backup by itself: a bad delete on primary can replicate to all nodes. You still need **point-in-time recovery** and tested restores.

**Replication lag**: time between commit on leader and apply on follower. Followers may serve **stale** reads. Products must declare tolerance:

- Social feed timeline: often OK.
- Just-created password reset token: not OK without routing to leader.

**Synchronous vs asynchronous** (preview, algorithms in next lesson):

- Sync: follower must ack before leader commits to client → stronger durability, higher write latency.
- Async: leader commits first → lower latency, risk of lost commits if leader dies before replication.

## Worked example

Alien Bank read replicas for `GET /balance` and `GET /transactions` (last 30 days). Writes (`POST /transfer`) go to primary only.

- Dashboard users occasionally see balance lagging 1-2s after transfer, which is acceptable with UI "processing" state.
- Fraud checks on new transfer use **consistent read from primary** or idempotency keys on write response.
- Replica in another AZ: **RPO** ≈ replication lag, and **RTO** = time to detect + promote + update DNS/connection pool.

## Trade-offs

| Benefit | Cost |
|---------|------|
| Read QPS headroom | Lag and stale reads |
| HA story | Failover complexity, split-brain risk |
| Geo read performance | Cross-region bandwidth and consistency |
| Offload analytics | Replica load can affect catch-up |

**Leader failure:** automatic promotion needs fencing (old leader must not accept writes). Manual runbooks are common in smaller teams.

**Read routing:** round-robin to replicas without lag awareness causes "I don't see my post yet" bugs. Route session reads to leader or track replication position.

## In interviews / at work

Say **who receives writes**, **where reads go**, and **what happens on failover**. Quantify lag if you can. Distinguish replication from **caching** (cache is disposable, while replica is durable copy).

Metrics: `seconds_behind_master`, replication slot lag, apply rate, errors on promotion.

## Key takeaways

- Replication duplicates data to remove a **single point of failure**, raise **availability**, serve reads **close to users**, and multiply **read throughput**, not for splitting dataset size (that's partitioning).
- Leader-follower is the default pattern, because one writer avoids write conflicts.
- Lag is inherent in async designs, so product and routing must account for staleness.
- Replicas complement, but do not replace, backups and tested recovery.