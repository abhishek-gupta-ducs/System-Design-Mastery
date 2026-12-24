---
id: M6-L04
title: Partitioning
module: M6-distributed-data
clips: ["33-partition", "34-partition-strategies"]
---

# Partitioning

## Learning goals

- Define **partitioning** (sharding) and how it differs from replication.
- Compare **range**, **hash**, and **directory (lookup)** partition strategies.
- Explain **hot partitions**, **skew**, and **rebalancing** pain.
- Discuss cross-partition queries and secondary indexes at a high level.

## Core concepts

**Partitioning** splits a dataset so each **shard** holds a subset of keys on its own nodes. Unlike replication (same data, multiple copies), each record lives on **one** primary shard (plus its replicas).

```mermaid
flowchart TB
  subgraph keys [Key space]
    K1[user 1-1M]
    K2[user 1M-2M]
    K3[user 2M-3M]
  end
  K1 --> S1[(Shard 1)]
  K2 --> S2[(Shard 2)]
  K3 --> S3[(Shard 3)]
```

### From the video: why partition, and the two rules

Replication copies the **entire** dataset to every node. The instructor gives two reasons that stops working: (1) the data becomes too large to fit on one node, and (2) even with secondary indexes, searching one huge dataset keeps getting slower. So we split the data by some logic, put part on one node and part on another, and then **replicate each partition**, since smaller pieces are easier to manage. Example: cap a node at 10,000 records and create a new partition (or split into 5,000 + 5,000) when it fills.

Two conditions for a good partitioning:

1. **Completeness**: combining all partitions must give back the **entire dataset**, so no data may be lost.
2. **Even distribution**: avoid one node holding 90% of the data/traffic while another holds 10%, because that defeats the purpose of partitioning.

**Shard key** (partition key) determines routing. Choose what matches **access patterns**: partition by `user_id` if almost all queries are per-user, and avoid partitioning only by `created_at` if you need per-user history unless that matches queries.

### Strategies

| Strategy | How it works | Pros | Cons |
|----------|----------------|------|------|
| **Range** | Contiguous key ranges per shard | Range scans, time-series friendly | Hot spots on latest range |
| **Hash** | `hash(key) mod N` or consistent hash ring | Even spread if key high-cardinality | No cheap range queries, resharding when N changes |
| **Directory / lookup** | External map key → shard | Flexible, manual moves | Lookup service is a dependency and must stay consistent |

**Composite keys** (e.g. `(tenant_id, user_id)`) colocate tenant data and bound blast radius per tenant.

**The video's four approaches** (it treats the two index strategies as partitioning approaches too):

1. **By key range**: users `user1`-`user50000` on partition 1, `user50001`-`user100000` on partition 2. Looks fair, but if partition 1 happens to hold mostly India users and partition 2 mostly US users, and the app is far more popular in the US, P1 might see ~100 req/s while P2 sees ~10,000 req/s.
2. **By hash of key**: run the ID through a hash function and route by the result (or by ranges of hash values). Spreads keys better, but if traffic still piles onto one partition you are back to rearranging data.
3. **Local secondary indexes** ("partitioning by secondary index", used by Cassandra and Elasticsearch): each partition keeps its own index over just its own rows.
4. **Global secondary index**: one index across all partitions that says which partitions hold matching rows.

### Hot partitions

A **hotspot** (video's definition) is a partition receiving far more requests than the others. Hotspots can overload and fail a node, forcing an unplanned redistribution of its data, so avoid them up front. The video suggests detecting skew by tracking (timestamped) request counts per node and **rearranging data** when one node gets most of the traffic.

If shard key is skewed (celebrity user, national holiday event), one shard gets disproportionate traffic. Mitigations:

- **Salt** hot keys (`user_id#bucket`) with read fan-in merge.
- **Split** partition or dedicated shard for outliers.
- **Rate limit** and cache at edge.

### Rebalancing

Adding shards requires **moving data**: dual writes, backfill, cutover, or consistent hashing to limit moved keys. Plan **operational windows** and verify **read-after-migration** correctness.

### Secondary indexes

On a single database you speed up filters (color, material, price) with **secondary indexes**: the query consults the small index instead of scanning the huge table. With partitions there are two ways to do the same.

**Local (per-partition) index**. The video's cars example: P1 holds car IDs 200-400 and indexes `blue → [209, 305]`, `red → [350, 359]`. P2 holds IDs 500-700 and indexes `blue → [509, 609]`, `red → [610, 690]`. Each partition answers "blue cars?" from its index without scanning rows, and a partition with no silver cars answers "none" immediately. Writes are cheap (index lives next to the row). The drawback, as the video says: because each partition only knows its own data, **every query must still be sent to every partition** (scatter-gather), even those with no matches.

**Global index**: keep one index that maps `blue → P1: [209, 305], P2: [509, 609]`, so a blue-car query goes **only to P1 and P2**, leaving P3, P4... free. Reads improve, but **writes get harder**, because adding car 1011 (blue) to, say, partition 79 must also update the global index, which may live on another node.

```mermaid
flowchart LR
  Q[Query: color = blue]
  subgraph local [Local indexes: ask everyone]
    Q --> LP1[(P1 + own index)]
    Q --> LP2[(P2 + own index)]
    Q --> LP3[(P3 + own index)]
  end
  Q2[Query: color = blue] --> GI[["Global index: blue to P1, P2"]]
  GI --> GP1[(P1)]
  GI --> GP2[(P2)]
```

> **Note:** the video describes the global index as kept on "a partition or a data center". At scale it is not a single node. The global index is itself **partitioned by the indexed value** (term-partitioned, e.g. DynamoDB GSIs), and it is usually updated **asynchronously**, so it can briefly lag the base table.

## Worked example

Alien Bank shards accounts by `account_id` hash across 32 shards. Transfers between two accounts may hit **two shards**. Use **distributed transaction** (2PC, rare), **saga** with outbox, or **avoid cross-shard transfers** via regional assignment (design choice).

Statement API: `GET /accounts/{id}` hits a single shard. `GET /accounts/by-customer/{customer_id}` needs GSI on `customer_id` or denormalized routing table.

Growth: at 32 shards, 80% disk → add 32 more (64 total) → rehash or consistent hash migration. Document downtime vs online rebalance.

## Trade-offs

| Upside | Downside |
|--------|----------|
| Write/read scale beyond one node | Cross-shard ops are hard |
| Fault isolation per shard | Uneven load without good keys |
| Smaller backups per shard | Schema migrations across fleet |
| Clear ownership boundaries | Application routing complexity |

**Do not shard too early**, because operational burden is real. **Do not pick a bad shard key**, because resharding later is expensive.

## In interviews / at work

State your **shard key** and **why**. Mention **hot key** plan. For SQL sharding, discuss **Vitess/Citus** vs app-level routing. For NoSQL, cite partition + sort keys (DynamoDB).

Monitor: per-shard QPS, disk, lag, query latency variance.

## Key takeaways

- Partitioning splits **key space**, replication copies **same keys**.
- Hash spreads load, range helps ordered scans, and directory adds flexibility at ops cost.
- Shard key must match dominant queries, because skew breaks horizontal scale.
- Two rules: partitions together must equal the **whole dataset**, and load must be **evenly distributed** (no hotspots).
- Rebalancing and secondary indexes are first-class design problems: **local** indexes mean scatter-gather reads, while **global** indexes mean targeted reads but costlier writes.