---
id: DEMO-L01
title: Smoke Test Lesson
module: _demo
clips: ["03-hello-system-design"]
---

# Smoke Test Lesson

## Learning goals

- Confirm markdown, Mermaid, and video rendering work in the app.
- Run a short quiz and track progress locally.

## Core concepts

System design is about **how parts work together** under real constraints.

```mermaid
flowchart LR
  Client --> LB[Load Balancer]
  LB --> API[API]
  API --> DB[(Database)]
```

## Worked example

Picture a mobile banking app: users expect transfers to be **correct**, **fast enough**, and **available** when they need money.

## Trade-offs

| Choice | Upside | Downside |
|--------|--------|----------|
| Strong consistency | Easier reasoning | Higher latency |
| Caching reads | Lower DB load | Staleness |

## In interviews / at work

Interviewers want structured thinking: requirements, estimates, high-level diagram, then deep dives.

## Key takeaways

- Separate **what** (functional) from **how well** (non-functional).
- Diagrams beat long bullet lists.
- Trade-offs show senior judgment.