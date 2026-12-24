---
id: M2-L03
title: APIs Overview
module: M2-networking-apis
clips: ["14-application-programming-interface"]
---

# APIs Overview

## Learning goals

- Define an API as a contract between producers and consumers.
- Explain the two core uses of APIs from the video: serving **other applications** and serving **your own frontend**.
- Explain why you expose APIs instead of giving consumers direct database access.
- Distinguish public vs partner vs internal APIs and why boundaries matter.
- List common API concerns: auth, rate limits, documentation, and backward compatibility.
- Place APIs in a system diagram between clients, gateways, and domain services.

## Core concepts

An **Application Programming Interface (API)** is a agreed way for one piece of software to use another without sharing internal implementation. In distributed systems, APIs are the **edges** where teams meet: mobile apps, BFFs, third-party integrations, and microservices all exchange data through contracts.

**Motivating example (from the video):** Zomato, Swiggy, Uber, Ola and Rapido all show a map in their apps. They did not build their own mapping engine. **Google Maps exposes APIs** that other applications call. That is the essence of an API: reuse someone else's capability through endpoints they expose.

### The two core uses of APIs

```mermaid
flowchart LR
  subgraph UseCase1["1 - Other applications"]
    Dev[Third-party app] -->|calls endpoints| MovieAPI[Movie app APIs]
  end
  subgraph UseCase2["2 - Your own frontend"]
    Web[React web app] -->|HTTP| BE[Your backend APIs]
    Mobile[Mobile app] -->|HTTP| BE
  end
  MovieAPI --> MovieDB[(Movie DB)]
  BE --> DB[(App DB)]
```

1. **Giving other applications access.** Picture a movie app (like IMDb or Rotten Tomatoes) that already stores movies, ratings and reviews. A developer elsewhere wants to build on that data. Instead of re-curating everything, they call the movie app's **endpoints** to read ratings, and even to *write* a review through an endpoint that already exists.
2. **Serving your own frontend.** A single product split into **backend** and **frontend** (web in React, a mobile app, or both). The frontends don't care what language the backend is written in. Any client that can make HTTP calls can consume the API.

Both can happen at once: some backends **restrict** APIs to their own frontends, while others **open** them to third parties too. That's a product and security decision.

### Why not just share the database?

Handing out direct database access is dangerous:

- Every consumer would have to understand your schema and handle query edge cases themselves.
- A consumer could **modify or delete** important data, breaking every other app that relies on it.
- You lose the business logic and validation already built into your endpoints (e.g. "write a review").

The API is the controlled gate in front of the data. This is true for third parties *and* for your own frontend.

**Why APIs dominate system design:**

- They **decouple** release cycles: mobile can ship weekly while core banking moves monthly if the contract is stable.
- They **encode boundaries**: clear ownership of schemas, errors, and SLAs.
- They **scale organizationally**: platform teams expose primitives, and product teams compose.

**API surfaces you will encounter:**

| Surface | Consumer | Typical stakes |
|---------|----------|----------------|
| **Public** | Internet developers, mobile apps | Versioning, abuse, legal/compliance |
| **Partner** | B2B integrations | SLAs, dedicated auth, audit trails |
| **Internal** | Other services in your mesh | Latency, authz, observability |

Regardless of style (REST, GraphQL, gRPC, events), production APIs share cross-cutting needs:

- **Authentication & authorization**: who is calling and what they may do.
- **Idempotency**: safe retries on payments and writes.
- **Observability**: request IDs, metrics per route, structured errors.
- **Documentation**: OpenAPI, proto comments, or internal catalogs.

At Alien Bank, `GET /accounts/{id}` is not "a URL". It is a promise about shape, error codes, and latency that the mobile, web, and fraud teams build against.

## Worked example

A payment initiation flows: mobile app → **API gateway** (TLS termination, JWT validation, rate limit) → **accounts service** → **ledger service**. Each hop is an API call with its own timeout and retry policy. The **external** contract is narrow (initiate payment, poll status), but **internal** contracts may be richer (protobuf with dozens of fields) because you control both ends.

## Trade-offs

| Tight contract | Loose contract |
|----------------|----------------|
| Predictable for consumers | Faster early iteration |
| Easier multi-team coordination | Risk of breaking callers |
| More upfront design | More runtime coupling |

**Synchronous HTTP APIs** are simple to reason about but tie availability tail to tail. **Asynchronous APIs** (queues, webhooks) trade immediate feedback for resilience. Often hybrid designs expose sync for reads and async for heavy writes.

## In interviews / at work

- **Interviews:** After requirements, outline **who calls whom** and whether the API is read-heavy, write-heavy, or workflow-oriented.
- **Work:** Treat breaking schema changes as **product events**: migration plans, dual writes, and consumer notifications.
- **Platform hygiene:** One gateway for auth and rate limits beats every team inventing its own.

## Key takeaways

- APIs let apps **reuse capabilities** (e.g. Google Maps inside Uber/Zomato) instead of rebuilding them.
- Two core uses: exposing data/features to **other applications**, and serving **your own frontends**. Never give consumers direct DB access.
- APIs are **language-agnostic**: a React or mobile client doesn't care how the backend is built.
- APIs are **contracts** at system boundaries, not implementation details.
- Public, partner, and internal APIs have different **risk and governance**.
- Auth, idempotency, docs, and observability apply to every style.
- Design the **call graph** early, because it drives latency, failure modes, and team ownership.