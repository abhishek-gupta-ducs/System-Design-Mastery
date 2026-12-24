---
id: M6-L06
title: Consistent Hashing & PACELC
module: M6-distributed-data
clips: []
---

# Consistent Hashing & PACELC

## Learning goals

- Explain **consistent hashing** and why naive `hash(key) mod N` is painful when N changes.
- Describe **virtual nodes (vnodes)** and **rebalancing** behavior on the ring.
- State **PACELC** and use it to reason about latency vs consistency when the network is healthy.
- Apply consistent hashing to **caches**, **load balancers**, and **distributed storage** routing.

## Core concepts

### Naive hashing problem

`shard = hash(key) % N` evenly spreads keys **only while N is fixed**. When N grows from 100 to 101, **almost every key** remaps, causing a catastrophic cache miss storm and data migration.

### Consistent hashing

Hash nodes and keys onto a **ring** (0 ... 2^32-1). Key maps to the **first node clockwise** from its hash.

```mermaid
flowchart LR
  subgraph ring [Hash ring]
    direction TB
    N1((Node A))
    N2((Node B))
    N3((Node C))
  end
```

When a node **joins** or **leaves**, only keys **between neighbors** move, which is **O(1/N)** of keys on average, not **O(all)**.

**Virtual nodes:** each physical machine owns many points on the ring (e.g., 100 vnodes), which gives smoother load when machines differ in capacity.

| Technique | Remap on add/remove | Load balance |
|-----------|---------------------|--------------|
| mod N | Most keys | Good if uniform hash |
| Consistent hash | Neighbor slice only | Needs vnodes for variance |
| Directory map | Explicit per key | Flexible, manual |

Used in: Dynamo, Cassandra token ring (conceptually), memcached clients, some CDN and LB schemes.

### PACELC

**If P**artition → **A** or **C** (same CAP tension).

**E**lse (normal operation) → **L**atency or **C**onsistency.

```mermaid
flowchart TD
  R[Request]
  R --> P{Network partition?}
  P -->|yes| AC[Choose A or C]
  P -->|no| LC[Choose L or C]
```

Examples:

- **Dynamo / Cassandra (often PA/EL):** high availability during partition, and when healthy, favor low latency reads with tunable consistency levels.
- **Traditional RDBMS single region (often PC/EC):** strong consistency, with latency acceptable on LAN.
- **Spanner (PC/EC with TrueTime):** consistency globally with bounded clock uncertainty, but pays latency/infrastructure cost.

PACELC reminds you interviews should cover **steady state**, not only disasters: "We use `LOCAL_QUORUM` for speed, and `SERIAL` when paying for strong reads."

### Operational notes

- **Hot spots** still happen if keys cluster on ring. Mitigate with vnodes, salting, or separate hot-key path.
- **Failure detection** + ring update must avoid routing to ghost nodes (gossip or controller service).
- **Uneven hardware:** weight vnodes per host capacity.

## Worked example

Global URL shortener cache layer: 20 Redis nodes, consistent hash by `short_code`.

- Add 5 nodes (20 → 25) → only ~20% of keys move (5/25, ideally), background rewarm.
- Celebrity link: same hash as millions of ordinary links unless salted. Add **local LRU** or **replica of hot key** on all nodes (special case).

Alien Bank session store, PACELC view: during partition, prefer **available reads** of session (AP). When network healthy, **EL** with 50ms p99 even if session might be 1 hop stale. Document logout delay edge case.

## Trade-offs

| Consistent hashing | Directory routing |
|--------------------|-------------------|
| Minimal remap on membership change | Predictable manual placement |
| Decentralized clients possible | Central catalog can bottleneck |
| Hot keys need extra patterns | Easy to pin outliers |

PACELC: optimizing **latency** often means **async replication**, **read from nearest**, **relax linearizability**, so document user impact.

## In interviews / at work

Sketch the ring when discussing **cache cluster expansion** or **shard adds**. Pair with **virtual nodes** and **replication factor** on ring (successor nodes store replicas).

For PACELC, give **two APIs** in one system with different EL vs EC choices.

Consistent hashing is the career-extra answer to the hotspot/rearranging pain from the partitioning video: hash-based partitioning with `mod N` forces a large reshuffle whenever you add a node, while a ring moves only a neighbor's slice.

## Key takeaways

- Consistent hashing limits key movement when nodes join/leave, and vnodes improve balance.
- PACELC adds **latency vs consistency** for the common non-partition case.
- Hot keys break naive hashing stories, so always mention mitigation.
- Use these frameworks to explain **behavior**, not to label products superficially.