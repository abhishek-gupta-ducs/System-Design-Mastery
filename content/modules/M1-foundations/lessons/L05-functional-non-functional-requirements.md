---
id: M1-L05
title: Functional & Non-Functional Requirements
module: M1-foundations
clips: ["09-types-of-requirement", "10-functional-requirement", "11-non-functional-requirement"]
---

# Functional & Non-Functional Requirements

## Learning goals

- Capture **functional** (behavior) and **non-functional** (quality) requirements before drawing architecture.
- Use a compact interview checklist so you do not miss scope or NFRs that change the design.
- Map common NFRs to architectural mechanisms (not buzzwords).

## Core concepts

**Requirements** are the contract between product and engineering. In system design they fall into two buckets:

| Category | Question answered | Examples |
|----------|-------------------|----------|
| **Functional (FR)** | What must the system **do**? | "User can reset password," "Transfer between accounts," "Search products by keyword" |
| **Non-functional (NFR)** | How well must it **behave**? | Latency, throughput, availability, durability, security, compliance, cost, operability |

```mermaid
flowchart LR
  FR[Functional requirements]
  NFR[Non-functional requirements]
  FR --> FEATURES[Features and APIs]
  NFR --> QUALITY[Quality attributes]
  FEATURES --> ARCH[Architecture]
  QUALITY --> ARCH
```

The video's one-line split: **functional requirements = what the system is going to do** (every feature, every action a user can take). **Non-functional requirements = how the system is going to perform**.

### The video's Amazon example

**Functional requirements** (e-commerce, Amazon-style), meaning every user-visible feature:

1. User can **register**
2. User can **log in**
3. User can **see products**
4. User can **search** products
5. User can **filter** products (the instructor deliberately splits search and filter into two requirements)
6. User can **add to cart**
7. User can **apply coupon codes** for discounts/promotions
8. User can **place an order**
9. User can **make the payment**
10. User can **track the order**

**Non-functional requirements** for the same app. Note that each one is **quantified** where possible ("response time should be low" is not enough, so say *how* low):

| NFR | Video's Amazon example |
|-----|------------------------|
| Scale | Handle **1 million daily active users** |
| Latency | Response time **< 200 ms per request** |
| Availability | Up **99.9%** of the time (bounded downtime per year), captured in **SLAs/SLOs** |
| Security | **Encrypt** data |
| Peak load | Handle **10×** normal traffic on sale days (Black Friday, Diwali, Holi sales) |
| Fault tolerance | Faults *will* happen, so detect, track, and recover from them fast |

**Generic NFR categories the video lists:**

- **Scalability**: when a server can't keep up, will you scale **vertically or horizontally**?
- **Availability**: uptime, written into **SLAs/SLOs** (e.g., a cloud provider promises a maximum downtime).
- **Reliability**: the video defines it as **no data loss**.
- **Performance**: latency percentiles: **p90, p95, p99**.
- **Security**: **authentication, authorization, encryption**.
- **Observability**: **monitoring and logging**, because real user behavior and bugs only show up after release.

> **Precision notes (where the video is loose):**
> - **SLA vs SLO:** an **SLO** is an internal target (e.g., 99.9% monthly availability). An **SLA** is the external contract built on it. Cloud SLAs (AWS, etc.) usually compensate breaches with **service credits**, not lawsuits as the video suggests.
> - **Reliability vs durability:** "no data loss" is strictly **durability**. **Reliability** is broader: the system keeps working correctly over time despite faults.
> - **Modular code** is mentioned under security in the video, but it is really a **maintainability** concern (good modularity can *help* security by limiting blast radius).

**Types of requirement** in practice also include **constraints** (must use existing IdP, budget cap, ship in Q2) and **assumptions** (mobile-first, single region v1). State assumptions aloud in interviews. They are not cheating. They show judgment.

### Functional requirements: depth

Good FRs are **testable** and **scoped**:

- In scope: internal transfers between Alien Bank accounts with daily limit $10k.
- Out of scope: international wires in v1.
- Edge: insufficient funds → clear error, closed account → reject.

Avoid solution words in FRs when clarifying with stakeholders ("use Kafka") unless that is a real constraint.

### Non-functional requirements: common dimensions

Use **SPECIFIC** targets when you can. Otherwise, give ranges and ask.

| NFR | Sample target | Design lever |
|-----|---------------|--------------|
| **Latency** | p99 read 100 ms | Cache, replicas, CDN, region |
| **Throughput** | 10k write RPS | Partitioning, queues, batching |
| **Availability** | 99.9% monthly | Redundancy, failover, graceful degradation |
| **Durability** | No committed write loss | Replication, fsync, backup/restore |
| **Consistency** | Strong for balances | Transactions, single leader, careful caching |
| **Security** | Encrypt PII at rest | KMS, TLS, least-privilege IAM |
| **Scalability** | 10× users in 12 months | Stateless tiers, data partitioning plan |
| **Maintainability** | Deploy without downtime | Rolling updates, feature flags |
| **Cost** | &lt; $X/month at 1M DAU | Right-size, tiered storage, spot for batch |

**CAP** and related trade-offs appear when NFRs conflict (e.g., low latency + strong consistency across continents).

## Worked example

**Prompt:** Design a URL shortener (preview for later modules).

**Functional (clarified):**

- Shorten long URL → unique short code
- Redirect short URL → original (301/302 policy stated)
- Optional: custom alias, expiration, click analytics

**Non-functional:**

- Read-heavy (100:1 read/write)
- Redirect p99 &lt; 50 ms
- Short codes unique globally
- 99.99% availability for redirects

Architecture shifts because of NFRs: **cache hot codes**, **KV store** for lookups, **async** analytics write, **CDN** optional at edge. Without the read-heavy NFR you might over-invest in write path consistency.

**Alien Bank transfer FR/NFR split:**

- FR: debit/credit paired, idempotent POST.
- NFR: ACID on ledger, audit log 7 years, fraud check &lt; 500 ms or async per policy.

## Trade-offs

| Prioritize | You gain | You sacrifice |
|------------|----------|----------------|
| Availability | Uptime during partial failures | Stale reads or deferred consistency |
| Strong consistency | Correct balances everywhere | Latency, regional complexity |
| Low cost early | Runway | Headroom for spikes |
| Feature breadth | Market appeal | Operational load |

NFRs **conflict**. Interview skill: pick a **default** and say what would change it ("If legal requires linearizable reads globally, I'd...").

## In interviews / at work

Spend the first minutes on **FR scope** and **3-5 NFRs with numbers**. Write them on the whiteboard. Refer back when choosing components ("We said 99.9%, so one AZ is not enough").

At work, product tickets often state FRs only. Engineering adds **NFR acceptance criteria** in RFCs. SREs translate NFRs to **SLOs** and error budgets.

Red flags: vague "it should scale" without read/write mix, ignoring privacy, promising five nines on a single-region MVP.

**Practice from the video:** next time you use Instagram, YouTube, Netflix, Flipkart, or WhatsApp, pause and write down 3-4 functional and 3-4 non-functional requirements the team must have designed for.

## Key takeaways

- **FR = behavior**, **NFR = quality**. Both drive the diagram.
- The video's Amazon NFRs are a good template: users (1M DAU), latency (< 200 ms), availability (99.9%), security (encryption), peak load (10× on sale days), fault tolerance.
- Quantify latency, availability, and scale when possible.
- Conflicting NFRs are features of real systems. Name trade-offs, do not hide them.