---
id: M6-L03
title: Replication Algorithms
module: M6-distributed-data
clips: ["32-replication-algorithms"]
---

# Replication Algorithms

## Learning goals

- Compare **synchronous** and **asynchronous** replication on latency and durability.
- Explain **leader-follower**, **multi-leader**, and **leaderless** replication at a high level.
- Apply **quorum reads/writes** (N, W, R) and the rule `W + R > N`.
- Recognize conflict scenarios in multi-leader setups and basic resolution strategies.
- Describe how a new follower is added and how a new leader is chosen after failure.

## Core concepts

### Sync vs async

| Mode | Write path | If follower slow/down | Durability on leader crash |
|------|------------|------------------------|----------------------------|
| **Synchronous** | Leader waits for follower ack | Writes block or fail | Committed data usually on multiple nodes |
| **Asynchronous** | Leader acks after local commit | Writes continue | Recent commits may be lost |

Semi-sync hybrids are common: one sync replica + others async (balance durability and latency).

**The video's profile-picture walkthrough.** A user updates their profile picture → app server → **leader**. The server never writes to followers directly. The leader forwards the change to F1 and F2 (F1 may be slower because it is farther away).

- **Async:** the leader updates its own data and immediately tells the user "done". Followers apply the change in the background and report back to the leader later. If F1/F2 fail, the user already has a confirmation, and the change is re-applied once they recover. Downside: a user who then reads from a lagging follower sees **stale data**.
- **Sync:** the leader waits for an OK from **every** follower before confirming. Upsides: all followers always hold the latest value, and if the leader dies any follower can be promoted easily. Downsides: much slower (grows with number and distance of followers), and the record stays locked while waiting, blocking other operations on it.

> **Note on the video's conclusion:** the instructor calls fully synchronous replication "impractical" and says we "always prefer async". Waiting for **all** followers is indeed rare, but production systems routinely use **semi-sync** (wait for one or a few replicas, e.g. MySQL semi-sync, Postgres `synchronous_standby_names`) or **majority quorums** (Raft/Paxos-based stores such as etcd, Spanner, CockroachDB) when losing acknowledged writes is unacceptable. Async is the common default, not the only sane choice.

### Leader-follower (single-leader)

One **leader** accepts all writes, and **followers** pull or receive a **replication log** (WAL/binlog). Simple conflict model: single serialization point.

**Adding a new follower (from the video).** A new F3 needs all the data the leader has, but you cannot stop writes while copying:

1. Take a **snapshot** of the leader (or of an existing follower, say F2, and then keep using F2 as the source for the whole process) at, e.g., 12:55 pm.
2. Load that snapshot into F3. This may take hours for large data.
3. Take a second, **incremental** capture of only the changes since 12:55 and apply it to F3.
4. Once F3 is caught up, connect it to the leader's replication stream as a normal follower.

In real databases step 3 is usually "replay the replication log from the snapshot's log position" (Postgres LSN, MySQL binlog coordinates) rather than a second snapshot.

**Leader failure / failover (from the video).** Elect a new leader by (1) picking the follower with the **most recent data** (latest applied update/timestamp, in practice the highest log position), then (2) reconfiguring: promote it, and point the other followers at it. The instructor also mentions **FsImage** (full metadata snapshot) and **edit logs** (incremental changes). These are HDFS NameNode terms, but the same "snapshot + change log" idea underlies database replication, new-follower bootstrap, and recovery.

```mermaid
sequenceDiagram
  participant C as Client
  participant L as Leader
  participant F as Follower
  C->>L: write
  L->>L: commit locally
  L->>F: replicate
  F->>F: apply
  L->>C: ack (async) or after F ack (sync)
```

### Multi-leader

Multiple nodes accept writes (often **per region**). Writes replicate between leaders. **Conflicts** possible when two regions update the same row, so you need **version vectors**, **last-write-wins (LWW)**, or **custom merge**.

Use when: offline-first apps, multi-region writes with partition tolerance. Avoid when: strong global invariants on every row without careful design.

**From the video.** Each data center (DS1, DS2) has its own leader and followers. A write in DS1 goes to L1, which updates its own followers **and** sends the change to L2, which updates DS2's followers. Benefits named: better performance (local writes), more fault tolerance (another leader can carry on), and support for collaborative work on the same document (the video's Google Docs/Sheets example).

**The rename conflict.** User 1 (via L1) renames file `A` → `B`, while User 2 (via L2) renames `A` → `C`. With async replication both get "OK", then the leaders exchange updates and disagree. The video gives three resolution strategies:

| Strategy | Rule | Caveat |
|----------|------|--------|
| **Last write wins (LWW)** | Later timestamp wins → file ends up `C` | Silently discards the other write and depends on clocks being comparable |
| **Higher replica ID wins** | Each leader gets an ID (L1 = 10, L2 = 11), and the higher ID always wins regardless of timing | Deterministic but arbitrary: one site's writes always lose |
| **Ask the user / app logic** | Like a Git merge conflict: show "you renamed to B, someone renamed to C. Keep which?" | Needs application code and UX for conflicts |

Beyond the video, systems also use **version vectors** to *detect* concurrency and **CRDTs/merge functions** to combine values automatically. (Real-time editors like Google Docs use operational transformation/CRDT-style merging rather than plain multi-leader database rows.)

### Leaderless (Dynamo-style)

Any replica may accept read/write, and the coordinator talks to **N** replicas.

**Quorum:** N replicas, write quorum **W**, read quorum **R**.

- **Strong read after write (often):** choose `W + R > N` so read touches overlap with latest write set.
- Example: N=3, W=2, R=2 → tolerates one replica down, and overlap guarantees see latest committed value in happy path.

```mermaid
flowchart LR
  C[Client]
  C --> V1[(Replica 1)]
  C --> V2[(Replica 2)]
  C --> V3[(Replica 3)]
```

**From the video.** There is no leader: the client sends **both writes and reads to multiple nodes**. Different nodes may return different values (one updated, one stale), so the client must decide which to trust. Used by Amazon Dynamo, Riak, Cassandra and Voldemort (the transcript mis-hears these as "React" and "VM").

Waiting for every node is too slow, so the video uses a **majority quorum**: with N nodes, a write is confirmed after **more than N/2** acknowledgements and a read queries **more than N/2** nodes. With N = 3, two OKs are enough to tell the user the profile picture is updated. If a read gets conflicting answers, the client can use timestamps/versions, or (as the video shows) consult a third node: two "updated" vs one "stale" → return the updated value.

> **Note:** majority-for-both is one valid setting of the general rule `W + R > N`. You can also trade, e.g. W = 3, R = 1 for read-heavy data. Also, N is the **replication factor per key** (often 3), not the total number of servers, so the video's point that ties become "rare with 10-12 servers" does not really apply, because systems resolve disagreements with **version numbers/timestamps**, not by counting votes.

**Hinted handoff** and **read repair** fix temporary divergence after failures.

**Sloppy quorum**: write to substitute nodes when primary set unavailable, trading strict ownership for availability (must understand ops implications).

### Conflict handling summary

| Topology | Conflicts | Typical resolution |
|----------|-----------|-------------------|
| Single-leader | Rare (one writer) | Ordering via log |
| Multi-leader | Expected | LWW, higher replica ID wins, ask user, merge rules, CRDTs |
| Leaderless + quorums | Temporary divergence | Read repair, versions |

## Worked example

Alien Bank mobile app (multi-region) allows nickname change offline, but account balance changes only via API to home region leader.

- **Nickname:** multi-leader or CRDT-style merge: "pick newest timestamp" with tie-breaker or ask user.
- **Balance:** single-leader per account shard, with cross-region writes rejected or forwarded to shard leader.
- **Session preferences:** leaderless with N=3, W=2, R=2 acceptable for low-stakes data.

Interview pitch: match topology to **invariant strength**, not one global algorithm.

## Trade-offs

| Choice | Wins | Loses |
|--------|------|-------|
| Sync replication | Durability | Latency, availability during follower loss |
| Async replication | Speed | Lost commits window |
| Multi-leader | Write locality | Conflict complexity |
| Higher W/R | Freshness | Latency, minimum nodes required |
| Lower W/R | Availability | Stale reads, anomalies |

**Linearizability** is expensive over WAN, so it is often relaxed for reads with explicit product rules.

## In interviews / at work

Draw leader-follower first, and escalate to multi-leader only when requirements force it. State **N, W, R** if discussing Cassandra/Dynamo. Mention **failover**: fencing, epoch numbers, `STONITH`.

Anti-pattern: calling everything "eventually consistent" without naming what users see.

## Key takeaways

- Sync vs async is a **latency-durability** knob at commit time. Full sync to every follower is rare, but semi-sync and majority quorums are common.
- New followers are bootstrapped with **snapshot + catch-up of later changes**, and failover promotes the **most up-to-date** follower.
- Multi-leader conflicts (the A→B vs A→C rename) are resolved by LWW, replica-ID priority, or asking the user, and each loses something.
- Single-leader minimizes conflicts, while multi-leader and leaderless trade simplicity for scale/geo.
- Quorums: `W + R > N` gives overlapping read/write sets. Tune W and R for workload.
- Pick algorithms per **data type**, not per entire system.