---
id: M6-L05
title: CAP Theorem
module: M6-distributed-data
clips: ["35-cap-theorem"]
---

# CAP Theorem

## Learning goals

- State **CAP** accurately and avoid common misinterpretations.
- Distinguish **CP** vs **AP** behavior during a **network partition**.
- Relate CAP choices to real systems (ZooKeeper, Cassandra, Postgres primary).
- Connect partition tolerance to modern **availability** and **consistency** definitions.

## Core concepts

CAP (Brewer): in a **distributed shared-data** system, when a **network partition** occurs, you cannot simultaneously provide:

- **C: Consistency** (here: **linearizability** / all nodes see same data at same time for reads/writes as if one copy).
- **A: Availability** (every request to a non-failing node gets a **non-error** response in bounded time).
- **P: Partition tolerance** (system continues despite dropped messages between nodes).

```mermaid
flowchart TD
  P[Partition tolerance required in distributed systems]
  P --> Choice{Partition happens}
  Choice --> CP[CP: reject or block some requests to preserve consistency]
  Choice --> AP[AP: serve requests with possibly stale / divergent data]
```

**Reality check:** partitions happen (GC pauses, switch failures, AZ outages). So designers effectively choose **how** the system behaves **during** a partition, not whether P exists.

**Not a license for sloppy design**: outside partitions, many systems offer strong guarantees. CAP describes the **worst-case trade-off**, not average case.

### CP examples (partition behavior)

- **Consensus stores** (etcd, ZooKeeper): prefer not serving writes (or reads) if quorum lost, choosing consistency over always-ok responses.
- **Primary with sync minority:** may block writes if cannot reach sync replicas.

### AP examples

- **Dynamo-family** with tunable quorums: may accept writes on available side and resolve divergence later (**eventual consistency**).
- **DNS/CDN**: availability often wins, and consistency is relaxed globally.

### Common mistakes

| Myth | Fact |
|------|------|
| "Pick two of three forever" | P is mandatory. Trade-off is **during partition** |
| "SQL is CA" | SQL on one node is CA until you replicate across partitions |
| "NoSQL is AP" | Many NoSQL systems offer strong options (e.g., linearizable reads with cost) |
| CAP replaces engineering | You still need durability, transactions, and monitoring |

### From the video: the three combinations

The instructor explains C and A with one scenario: data is updated on node 1 and someone reads it from node 2 before the update has arrived.

- **Consistency = latest information for every user.** Show a "loading..." state until node 2 has the update, then show fresh data, trading away availability of that data for a moment.
- **Availability = always respond.** Don't show a spinner. Return what node 2 has, even if it is **stale**.
- **Partition tolerance** = the link between nodes is broken. You can either wait for the connection to be fixed (consistent) or keep answering with possibly stale data (available).

| Combination | Video's explanation | Video's example |
|-------------|--------------------|-----------------|
| **CA** | Only possible with a **single database/node**. Once there are two nodes, any update takes time to propagate, so you must pick between showing stale data and waiting | Small apps on one DB |
| **CP** | A node without the latest data stops serving those requests (they are redirected to nodes with consistent data) until it is updated | Banking: when you send ₹100, the recipient waits for the transaction to process before seeing it |
| **AP** | Every request is answered, possibly with stale data | Instagram: followers seeing your new photo 1-2 seconds late is fine |

The video's conclusion matches the industry view: CA works for a single node, but **once a system scales out you no longer get to pick CA, because the real choice is between consistency and availability**.

> **Notes on the video's wording:** (1) The instructor says CAP is about trade-offs between "capacity and availability", which is a slip. It is **consistency** and availability. (2) The video introduces P as "partitioning ... we need to divide our data into multiple nodes". In CAP, **P means a network partition** (nodes cannot talk to each other), not data partitioning/sharding from the previous lesson. Even a fully replicated, unsharded system faces CAP. (3) "Consistency" in CAP means linearizability, which is stricter than the C in ACID.

**PACELC** extends this (next lesson): if **no** partition, still choose **latency** vs **consistency**.

## Worked example

Alien Bank config service vs account balance store:

- **Config flags:** AP acceptable, with stale flag for seconds and rolling revert.
- **Ledger balances:** CP leaning. If AZ partition loses quorum, **fail writes** rather than double-spend. Reads may route to quorum leader only.

During partition, mobile app might read cached balance (application-level AP) while core ledger stays CP: **layers** choose differently.

## Trade-offs

| Bias | Good for | Risk |
|------|----------|------|
| CP | Money, inventory, leader election | Unavailability during partition |
| AP | Social feeds, analytics, shopping carts (with merge) | Conflicts, surprise staleness |
| Mixed stack | Right tool per use case | Ops and mental model complexity |

**Detection:** timeouts vs explicit errors, **fencing** for split-brain, and **quorum** math for minimum live nodes.

## In interviews / at work

When asked CAP, ask **which operation** and **which failure**. Example answer: "During partition we'd prefer CP for transfers (stop writes without majority) but AP for read replicas serving marketing pages with TTL."

Do not recite CAP without tying to **user-visible behavior**.

## Key takeaways

- Under partition, **C** and **A** (as defined) conflict, so real systems pick per-operation policies.
- **P** is non-optional in distributed deployments. CA only describes a single node. P means a **network** partition, not sharding.
- Video rule of thumb: Instagram-style feeds lean **AP**, while banking transfers lean **CP**.
- Map stores to CP/AP **failure modes**, not logos.
- CAP is a lens, and PACELC and concrete SLAs finish the story.