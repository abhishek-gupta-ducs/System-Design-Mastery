---
id: M1-L06
title: Back-of-Envelope Estimation
module: M1-foundations
clips: []
---

# Back-of-Envelope Estimation

## Learning goals

- Derive **QPS**, **storage**, and **bandwidth** from DAU/usage assumptions in 5-10 minutes.
- Use powers of two and round numbers, and sanity-check against known systems.
- Turn estimates into **design decisions** (shards, cache size, replication factor).

## Core concepts

Back-of-envelope (**BOE**) math is not precision engineering. It is **order-of-magnitude** reasoning so you do not propose a single MySQL for a billion-write-per-day system.

### Handy constants

| Fact | Approximation |
|------|----------------|
| 1 day | ≈ 86,400 s → **~100k s** (easy mental math) |
| 1 year | ~**3 × 10⁷** s |
| 1 million | 10⁶ |
| 1 billion | 10⁹ |
| 1 KB | 10³ bytes (use 1024 when close) |
| 1 GB | ~10⁹ bytes |
| 1 TB | ~10¹² bytes |

**Peak QPS** ≈ `daily_operations / 100k × peak_multiplier` (often **2-5×** average for consumer apps, **10×** for flash sales if stated).

### Three estimations interviewers love

1. **Traffic (QPS)**: requests or transactions per second (separate read vs write).
2. **Storage**: bytes retained over the retention period (include replication factor).
3. **Bandwidth**: egress from API/CDN (response size × QPS).

```mermaid
flowchart LR
  ASSUM[Assumptions: users, actions/day]
  ASSUM --> QPS[QPS average and peak]
  ASSUM --> STORE[Storage over retention]
  ASSUM --> BW[Bandwidth]
  QPS --> SCALE[Service count / sharding]
  STORE --> TIER[DB vs object store / TTL]
  BW --> CDN[CDN and regional edge]
```

Always **state assumptions**. Wrong assumptions with clear math beat silent guessing.

## Worked example

### Alien Bank: reads and writes

**Given (assumed for exercise):**

- 50M registered, **5M DAU**
- Each DAU: **10 balance/history reads** and **2 transfers** per day
- Peak hour carries **20%** of daily traffic. Within peak, **3×** local spike

**Read QPS (average):**

- Reads/day = 5M × 10 = **50M**
- Average read QPS ≈ 50M / 100k = **500**
- Peak read QPS ≈ 500 × (1/0.2) × 3 ≈ **7,500** (round to **~8k**)

**Write QPS (transfers):**

- Writes/day = 5M × 2 = **10M**
- Average write QPS ≈ 100
- Peak ≈ **~1.5k**

**Design note:** Reads dominate → **cache + replicas**, but writes still need **transactional primary** and idempotency. ~8k read RPS is modest for a cached service, and one region can work with horizontal pods.

### Storage: ledger rows

- 10M transfers/day × 2 ledger lines × **200 bytes**/line ≈ **4 GB/day** raw entries
- 7-year retention (compliance): 4 GB × 365 × 7 ≈ **~10 TB** (order 10¹³ bytes before indexes)
- With **3× replication** on hot store + **cold archive** to cheaper tier → plan **tens of TB** operational, **object storage** for cold.

Indexes add **2-3×** overhead, so say **~30 TB** all-in for planning.

### Bandwidth: API responses

- History API returns **20 KB** JSON, **20%** of reads hit API (rest cached): effective API reads ≈ 100M/day × 20% = 20M, then × 20 KB ≈ **400 GB/day** egress ≈ **~5 MB/s** average. CDN/cache collapses this further.

### URL shortener quick BOE (interview classic)

- 500M new URLs/month ≈ **~200/s** creates
- 100:1 read/write → **~20k read/s** peak after multiplier
- 500 bytes per mapping × 5B URLs (5-year) ≈ **2.5 TB** + indexes → **KV + cache** mandatory

## Trade-offs

| Estimate | If too high | If too low |
|----------|-------------|------------|
| QPS | Over-provision cost | Outages at launch |
| Storage | Expensive disks early | Emergency resharding |
| Bandwidth | Unnecessary CDN | Slow UX, bill shock |

Round **up** on storage and peak QPS for headroom, and show **growth factor** ("10× in a year → shard plan by account_id").

## In interviews / at work

Write a small table on the board: **Assumption | Daily | Avg QPS | Peak QPS**. Narrate rounding ("I'll use 100k seconds per day").

Connect to architecture: "~8k peak reads → 20 pods at 500 RPS each if 50% cache hit" (numbers illustrative).

At work, BOE feeds **capacity tickets** and **budget**. Revisit quarterly, because DAU curves lie.

Common mistakes: forgetting **replication** in storage, mixing **registered users** with **DAU**, using average QPS for capacity without peak, and ignoring **metadata** size.

## Key takeaways

- BOE = assumptions + **QPS, storage, bandwidth** in minutes.
- Separate **read vs write** traffic. Peaks beat averages.
- Use results to justify **cache, shards, queues, and tiers**, not to impress with decimals.