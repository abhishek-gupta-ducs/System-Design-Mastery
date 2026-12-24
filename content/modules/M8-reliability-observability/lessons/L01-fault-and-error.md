---
id: M8-L01
title: Fault and Error
module: M8-reliability-observability
clips: ["38-fault-error"]
---

# Fault and Error

## Learning goals

- Distinguish **fault** (defect) from **error** (incorrect internal state) and **failure** (user-visible break).
- Classify fault sources: the video's **hardware / software / human** split, extended with **dependency** faults.
- Contrast random, abrupt hardware faults with mostly reproducible software faults, and explain why human error is the hardest to predict.
- Relate reliability vocabulary to **defensive design** (timeouts, bulkheads, graceful degradation).
- Explain fault tolerance vs fault avoidance in interviews and incident postmortems.

## Core concepts

Reliable systems assume things **will** go wrong. The vocabulary keeps postmortems precise and designs honest.

| Term | Meaning | Example |
|------|---------|---------|
| **Fault** | Underlying cause or condition | Bad disk sector, buggy deploy, misconfigured LB |
| **Error** | Incorrect state inside the system | Wrong checksum, corrupted row, stale cache entry |
| **Failure** | Observable break in promised behavior | HTTP 503, double charge, missed SLA window |

A single fault can produce many errors. Errors may or may not surface as failures depending on detection and containment.

```mermaid
flowchart LR
  F[Fault] --> E[Error]
  E --> D{Detected?}
  D -->|yes + not masked| Fail[Failure]
  D -->|no or corrected| OK[Correct output]
```

> The video uses "fault" and "error" loosely and interchangeably, defining either as "the system is not responding the way it should." The fault → error → failure chain above is the standard reliability vocabulary (as in DDIA and SRE practice), and it makes postmortems more precise.

### From the video: hardware, software, and human faults

The instructor sorts faults into **three categories**:

| Category | Examples from the video | Nature | Mitigation he gives |
|----------|------------------------|--------|---------------------|
| **Hardware** | Server down, DB crash, disk failure, out-of-memory, damaged network cables, power supply, a misconfigured node, overheating under a request spike, a compromised database | **Random and abrupt**, and inevitable | Run **multiple** servers/DBs so others take over, alert on early risk signals, and scale the system |
| **Software** | Badly written code, unhandled exceptions, edge cases found only by real users, bad configuration, dev vs prod environment mismatch, parallel work on the same file breaking at merge, slow requests | **Not random, deterministic:** the same steps reproduce the error, which makes it findable, but it must be fixed **ASAP** | Handle exceptions, cover edge cases, test every component on each build, configure env vars and replicate prod config in dev |
| **Human** | Mistakes by developers or operators | **Least predictable**, called "the most unreliable component" | Good engineering habits: no **bandage/quick fixes**. Go deep and fix the root cause. |

He also stresses that humans are the **most powerful** and **accountable** part of the lifecycle. Even when code is written by AI, a human must review it and own it, because it ships to human users.

> Notes:
> - Many software faults are reproducible, but not all. **Race conditions, memory leaks, and timing bugs** are notoriously **non-deterministic** ("heisenbugs"). That is why observability matters.
> - The video says components usually "give an alert beforehand" while humans don't. Hardware often fails **without** warning too (as the video itself notes for abrupt failures), so design for redundancy rather than relying on early signals.
> - The video's "human fault" corresponds to the **operator/process** category below. Industry data (for example, outage postmortems) consistently ranks config and operator changes among the top causes of outages.

### Fault categories

- **Hardware**: disk, NIC, power, rack. Mitigated by replication, RAID, spare capacity.
- **Software**: logic bugs, race conditions, memory leaks. Mitigated by testing, rollbacks, feature flags.
- **Operator / process**: wrong config push, fat-fingered delete. Mitigated by automation, least privilege, review.
- **Dependency**: upstream API slow or down. Mitigated by timeouts, circuit breakers, fallbacks (used sparingly).

**Byzantine faults** (arbitrary/malicious behavior) matter in security-sensitive or multi-tenant platforms. Most product backends design for **crash-stop** faults first.

### Error handling vs reliability

- **Detect**: health checks, assertions, checksums, contract tests.
- **Contain**: process isolation, bulkheads, rate limits so one tenant does not starve others.
- **Recover**: restart, failover, replay from queue, human rollback.

**Fault tolerance** means the system continues **within its SLO** despite faults. **High availability** is often stated as nines of uptime, but reliability also includes **correctness** under retries and partitions.

## Worked example

Alien Bank's transfer service sees a **dependency fault**: the fraud-scoring API times out. Internally the call returns an **error** state ("unknown fraud result"). Product policy chooses **fail closed**, so the transfer endpoint returns **failure** (`503` + retryable) rather than skipping fraud checks. A different policy (fail open) would hide the fault but increase financial **failure** risk from bad actors.

Meanwhile a single bad switch is a **hardware fault**. Routing traffic to healthy AZs prevents user-visible **failure** if the app tier is multi-AZ and the database fails over cleanly.

## Trade-offs

| Strategy | Benefit | Cost |
|----------|---------|------|
| Fail closed on dependency | Safer semantics | More user-visible errors during outages |
| Fail open | Higher apparent availability | Silent correctness bugs |
| Retry without idempotency | Masks transient faults | Duplicate side effects |
| Ignore small error rates | Simpler ops | Slow drift into brownouts |

Prefer **explicit failure modes** in design docs: what happens when Redis, DB read replica, or KYC provider is down?

## In interviews / at work

In interviews, when asked "what if X fails?", name the **fault**, the **detection** signal, and whether users see **failure** or degraded success. Mention **blast radius** and **runbooks**.

At work, blameless postmortems separate **root cause (fault)** from **contributing errors** and **customer impact (failure)**. SRE error budgets connect failure rates to release velocity.

## Key takeaways

- Fault → error → failure is a useful chain, but not every fault becomes a customer-visible failure.
- Classify faults by source to pick the right mitigation (hardware vs dependency vs config).
- Hardware faults are random, so add redundancy. Software faults are mostly reproducible, so test and fix fast (and watch for non-deterministic races and leaks). Human faults call for root-cause fixes and safe change processes, not bandage fixes.
- Reliability is correctness + availability under realistic faults, not "zero bugs."
- Alien Bank-style regulated flows often **fail closed** when safety checks cannot run.