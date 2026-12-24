---
id: M1-L04
title: Data vs Compute Intensive Apps
module: M1-foundations
clips: ["06-types-of-applications", "07-data-intensive-application", "08-compute-intensive-application"]
---

# Data vs Compute Intensive Apps

## Learning goals

- Ask "data-intensive or compute-intensive?" **before** choosing components, and use the video's rule: where is the time lost?
- Classify products as **data-intensive**, **compute-intensive**, or mixed, and design differently for each.
- Choose bottlenecks to optimize first (I/O vs CPU vs memory vs network).
- Apply this lens in interviews when the prompt is vague ("design YouTube" vs "design a fraud model").

## Core concepts

**Application types** are a shorthand for **dominant constraints**:

| Type | Dominant cost | Typical questions | Architecture bias |
|------|---------------|-------------------|-------------------|
| **Data-intensive** | Storage, bandwidth, query latency | How much data? Read/write ratio? Retention? | Partitioning, replication, indexes, caches, warehouses |
| **Compute-intensive** | CPU/GPU cycles, memory | How heavy per request? Batch vs real-time? | Horizontal workers, queues, autoscale, specialized hardware |
| **Mixed** | Both | Which path is hot? | Split read/compute pipelines |

```mermaid
quadrantChart
  title Where the bottleneck usually lives
  x-axis Low data volume --> High data volume
  y-axis Low compute per unit --> High compute per unit
  quadrant-1 ML training / video transcode
  quadrant-2 Flight simulators and crypto
  quadrant-3 Small internal tools
  quadrant-4 Feeds / chat / log pipelines
```

### Ask this first (from the video)

The video's warning: when designing, we tend to jump straight to tools: client, database, cache, arrows. The smarter first question is **"What type of application is this: data-intensive or compute-intensive?"** That one distinction saves **money, time, and complexity**.

Its motivating scenario: two apps with the **same number of users** on the **same network** both suffer **latency** (slow responses). Possible fixes include more databases, new caching layers, a better caching mechanism, or more CPU/GPU power. Which lever helps depends entirely on the app type, and **components are not free**, so money spent on the wrong one is wasted and makes for bad system design.

**Data-intensive (video's framing):** the focus is on **storing, gathering, moving, and continuously updating data**, and the computation is simple. When slow, blame the **database calls, network calls, or server configuration**, not the client's CPU. Most applications you'll work on are data-intensive.

- Examples from the video: **Instagram feed**, **WhatsApp messages**, **bank transactions**, **analytics dashboards**, **log processing systems**.
- Worries: How fast can we read? How safely do we store? How many users can use the same data simultaneously? **What if a server, network call, or DB machine dies?**
- Tools: databases, **caching**, **replication**, **sharding**, data-consistency techniques.
- **Instagram walkthrough:** fetch posts → sort by time or relevance → show images/videos → like, comment, share. No complex maths. Challenge: millions of users reading and writing at once. Instagram scales with **multiple databases**, **aggressive caching**, and a **CDN** for images/videos, and the DB stores only the **file location**, not the media itself. "We hardly touch the CPU or GPU". The problem is **data movement between components**.

**Compute-intensive (video's framing):** the opposite: little data fetched, but **heavy calculation**. The system is **CPU/GPU bound**.

- Examples from the video: **image processing**, **video rendering**, **ML model training**, **simulation**, **cryptography**.
- Worries: How fast can we compute? Can work run **in parallel** (e.g., let an image process in the background while the user keeps using the app)? How do we **reduce compute cost**? Should we **use a GPU instead of a CPU**?
- **Flight simulator walkthrough:** a country trains many pilots each year and can't risk real aircraft on beginners, so it uses simulators that must behave exactly like the real plane. The concerns: parallelism, GPU vs CPU, cost, and good algorithms.

**Mixed by feature:** an app isn't one or the other. Each **feature** can differ. **YouTube** is data-intensive for **serving videos** and compute-intensive for **recommendations**.

**The video's rule of thumb:**

> If time is lost in **data movement**, it's data-intensive. If time is lost in **computation**, it's compute-intensive.

> **Fact check:** the video says WhatsApp handles "around 2 to 10 million messages per day." That is far too low. WhatsApp publicly reported on the order of **100 billion messages per day** (2020). The point stands (chat is heavily data-intensive), but the number does not.

### Going deeper

**Data-intensive** examples: social feeds, logging platforms, e-commerce catalogs, banking ledgers at scale. Challenges include **growth of stored bytes**, **fan-out reads**, **consistency across shards**, and **ETL** to analytics.

**Compute-intensive** examples: image/video transcoding, ML inference, ad bidding, cryptographic mining (extreme), route optimization. Challenges include **job scheduling**, **idempotent workers**, **GPU pools**, and **tail latency** when queues backlog.

Most famous "system design" prompts are **data-intensive with compute pockets** (e.g., YouTube: blob storage + CDN + transcoding farm).

## Worked example

### Case A: Alien Bank transaction export (data-intensive)

Compliance wants seven years of transactions queryable by account.

- **Storage estimate:** 50M users × 400 tx/year × 200 bytes ≈ 4 TB/year raw (order-of-magnitude). Compress and tier cold data.
- **Design:** OLTP ledger stays on operational DB. **Archive** to object storage + **columnar** warehouse for auditors, with async ETL, not giant JOIN on production.

### Case B: Alien Bank real-time fraud scoring (compute-intensive)

Each transfer runs 50 features through a model in 30 ms p99.

- **Design:** **Dedicated inference service** (CPU or GPU), **precomputed features** in Redis, **circuit breaker** if model down (fallback rules). Scale replicas on queue depth or CPU, **not** the same scale pattern as the ledger DB.

### Case C: Mixed ("photo bank checks")

Users upload check images. OCR extracts amount (compute), metadata stored (data).

- Upload → object storage (data) → queue → OCR workers (compute) → results DB. Bottleneck shifts by phase. Use separate autoscaling policies.

## Trade-offs

| If you optimize wrong dimension | Result |
|----------------------------------|--------|
| More API servers on a disk-bound DB | Higher cost, same latency |
| Bigger DB on CPU-bound encoding | Storage bill, still slow transcode |
| One cluster for OLTP + heavy analytics | Noisy neighbor, incident risk |

**Colocation** of compute near data (same AZ/region) saves bandwidth dollars and latency for data-heavy jobs. **Disaggregation** (S3 + Lambda-style) wins when compute is spiky and storage is durable and cheap.

## In interviews / at work

Ask: **"What is the unit of work, and what resource does it burn?"** A feed read burns **network + cache/DB**, while a training job burns **GPU-hours**.

State explicitly: "This is read-heavy data-intensive, so I'll focus on caching and partitioning before adding application servers."

At work, capacity planning uses different metrics: **IOPS and replication lag** vs **CPU utilization and queue age**. Mixed systems need **both** dashboards.

## Key takeaways

- Before picking tools, ask: **is time lost in data movement or in computation?**
- Instagram scales with more databases, aggressive caching, and a CDN, not more CPU. A flight simulator scales with parallelism, GPUs, and better algorithms.
- Label the system **data-, compute-, or mixed-intensive** early.
- Match scaling tools to the bottleneck (shards/replicas vs worker pools/GPUs).
- Real products combine both: separate paths instead of one generic "scale out."