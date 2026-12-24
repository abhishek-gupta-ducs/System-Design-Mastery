---
id: M1-L01
title: Hello System Design
module: M1-foundations
clips: ["01-introduction", "03-hello-system-design"]
---

# Hello System Design

## Learning goals

- Explain what system design means in interviews and on real teams.
- Define a system as **components + a common goal**, and contrast engineered systems with natural ones.
- Distinguish system design from coding, DevOps-only work, or single-service tuning.
- Adopt a repeatable interview and design-doc mindset: requirements → estimates → architecture → trade-offs.

## Core concepts

### Why system design? (from the video)

The course opens with one line worth remembering:

> **Anyone can write code that works. System design is what makes it work for a million people at once.**

When you learn a language and a framework, your project works, for 10 users. The real question is whether it still works when **10 million users** hit it at the same time. WhatsApp, YouTube, Instagram, and Amazon all serve millions of concurrent users and keep working. System design is how. Interviewers rarely announce "this is the system design round," but they expect you to reason about these concepts when solving a complex problem.

### What is a "system"?

The instructor contrasts two kinds of systems:

- **Natural systems** (the digestive or respiratory system) were not built by us. We discovered their components over time and can change very little about them.
- **Engineered (IT) systems** are built by engineers, so we **choose** the components to match our requirements and keep improving the system based on the load, requests, and traffic it receives.

Splitting the term into its two words gives the working definition used throughout the course:

> **System = components + common goal.** One or more components working together toward a common purpose (one or several use cases). **Design** is choosing those components and how they fit, based on requirement analysis of the application.

```mermaid
flowchart LR
  C1[Component] --> G((Common goal))
  C2[Component] --> G
  C3[Component] --> G
```

### A working definition for interviews and design docs

**System design** is the practice of defining how software components, data stores, networks, and people/processes work together so a product meets **functional** needs (what it does) and **non-functional** needs (how well it does it) at expected **scale** and **cost**.

It is not:

- Picking React vs Angular in isolation
- Optimizing one hot loop without asking who calls it
- Drawing boxes with no requirements or failure story

It **is**:

- Translating user and business goals into an architecture others can build and operate
- Making trade-offs explicit (latency vs consistency, build vs buy, simplicity vs flexibility)
- Reasoning about growth: more users, more data, more regions, more teams

```mermaid
flowchart TB
  subgraph inputs [Inputs]
    FR[Functional requirements]
    NFR[Non-functional requirements]
    C[Constraints: budget, timeline, team]
  end
  subgraph process [Design process]
    EST[Back-of-envelope estimates]
    HLD[High-level design]
    DD[Deep dives on hot paths]
  end
  subgraph outputs [Outputs]
    DOC[Diagram + narrative]
    OPS[Operability: monitoring, rollout]
  end
  FR --> EST
  NFR --> EST
  C --> HLD
  EST --> HLD
  HLD --> DD
  DD --> DOC
  DD --> OPS
```

Senior engineers and staff roles spend much of their time here: RFCs, architecture reviews, incident postmortems that change the shape of the system, not just the line of code that broke.

## Worked example

Imagine you join a fintech startup. The CEO says: "We need a mobile app where users can see balances and send money."

A **system design** framing immediately asks:

1. **Who** are the users (consumers, businesses) and **where** (one country vs global)?
2. **What** must happen for a transfer (instant vs batch, limits, fraud checks)?
3. **How well** must it work (p99 latency, availability during market hours, regulatory audit)?

You would not start with "PostgreSQL vs MongoDB." You would clarify scope, sketch clients → API → ledger/store → notifications, then justify choices. That structured curiosity is what interviewers mimic with prompts like "design a ride-sharing service" or "design a news feed."

## Trade-offs

| Stance | Benefit | Cost |
|--------|---------|------|
| Start wide (many features in v1) | Faster demo | Fragile architecture, unclear priorities |
| Start narrow (one golden path) | Learn and iterate safely | Product may feel thin early |
| Over-document before building | Alignment | Slower shipping if taken too far |
| Under-document | Speed | Rework when scale hits |

Good system design balances **clarity** with **velocity**: enough structure that the team does not paint itself into a corner, not so much that you never ship.

## In interviews / at work

**Interviews:** Expect 35-45 minutes. Clarify requirements (~5-10 min), do rough math (~5 min), draw HLD (~10-15 min), deep-dive 1-2 areas (~10 min). Communicate trade-offs aloud. "It depends" is fine if you say **on what**.

**At work:** Design docs and RFCs follow the same spine. Add ownership boundaries (which team runs which service), SLOs, migration plans, and security/compliance early for regulated domains.

**Anti-patterns:** Jumping to Kafka because you used it last week, ignoring read vs write ratio, forgetting failure modes (dependency down, partial outage, duplicate requests).

## Key takeaways

- Code that works for 10 users is not the same as a system that works for 10 million at once. That gap is system design.
- **System = components + common goal**. Engineered systems let you pick and upgrade components as load grows.
- System design connects **requirements**, **scale**, and **component interactions**.
- Process beats memorized templates: clarify → estimate → diagram → deepen → trade-offs.
- The goal is a system your team can **build, run, and evolve**, not a perfect diagram.