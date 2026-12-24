---
id: M2-L04
title: Types of APIs
module: M2-networking-apis
clips: ["15-types-of-apis"]
---

# Types of APIs

## Learning goals

- Compare the five styles the video covers (REST, SOAP, GraphQL, gRPC, and WebSockets) and when teams pick each.
- Match API style to client type (browser, mobile, service-to-service).
- Explain how transport and schema choices affect performance, tooling, and evolution.
- Avoid "one true API style" thinking in interviews and architecture reviews.

## Core concepts

Teams choose an API **style** based on consumers, payload shape, and operational maturity, not fashion.

### REST (Representational State Transfer over HTTP)

- Resources identified by URLs, verbs via HTTP methods (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`).
- Most used style today because it is easy and well structured, usually with **JSON** (JavaScript Object Notation) bodies.
- Cache-friendly reads when using proper methods and cache headers.
- **Great for:** public HTTP APIs, CRUD domains, CDN-cacheable reads, broad client support.
- **Friction:** over/under-fetching when screens need many resources, and multiple round trips.

### GraphQL

- **Graph Query Language**: a query language (the video compares it to SQL) for APIs.
- Single HTTP endpoint. Instead of hitting many endpoints, the frontend sends **queries** describing the tree of data it needs.
- Server resolves fields, often in one round trip for complex UIs.
- **Great for:** mobile/web product teams iterating on screens without N+1 REST calls.
- **Friction:** query complexity limits, caching at HTTP layer harder, requires disciplined resolvers and auth per field.

### gRPC

- **RPC = Remote Procedure Call.** Created at Google. Officially the "g" is a recursive "gRPC" (its meaning changes per release), though many people read it as "Google".
- Binary **Protocol Buffers** over HTTP/2, with strong **typed contracts** and efficient streaming.
- Protobuf messages are usually much **smaller and faster to (de)serialize** than JSON or XML, which is why the video recommends gRPC for **microservice-to-microservice** calls: internal hops should be fast so the final response to the frontend stays low-latency.
  - *Note:* the video says protobuf is "more efficient than JSON and XML combined", so treat that as a figure of speech. Typical gains are several-fold smaller payloads and faster parsing, varying by data shape.
- **Great for:** low-latency **service-to-service** calls, polyglot microservices, bi-directional streams.
- **Friction:** not browser-native without gateways, and needs protobuf workflow and breaking-change discipline.

### SOAP

- **Simple Object Access Protocol.** XML envelopes, WSDL contracts, heavy enterprise tooling, often over HTTP with WS-* extensions.
- XML is **bulky**: every field is wrapped in repeated opening/closing tags, which JSON avoids, so JSON replaced XML for most new APIs.
- Many **legacy systems** built before JSON's rise still expose XML/SOAP. To integrate, you either learn to work with XML directly or put a **middleware** layer in between that converts XML ↔ JSON for your application.
- **Great for:** legacy enterprise integrations, strict contract governance in regulated industries.
- **Friction:** verbose payloads, weaker ecosystem for greenfield mobile/web.

### WebSockets

- Used for **real-time** features: notifications, chat streams, live quizzes. (Video example: the live quiz app on the Telescope channel, where scores depend on response time and correctness, keeps its connections over WebSockets.)
- **Different architecture:** in REST/SOAP/GraphQL/gRPC unary calls, the client sends a request and the server responds. With WebSockets, the client opens a connection once (an HTTP **Upgrade** handshake), creating a persistent **two-way channel**. After that **either side (including the backend) can send messages** at any time.
- Without it, the frontend would have to **poll** repeatedly ("any new notifications? any new chat?"), wasting requests and adding delay.
- **Friction:** long-lived connections are stateful, so load balancers, scaling, reconnection and fan-out need extra design.
- *Note:* WebSocket is strictly a **communication protocol**, not an API design style like REST. The video groups it with API types because it is a common way apps expose real-time interfaces.

```mermaid
sequenceDiagram
  participant FE as Frontend
  participant BE as Backend
  Note over FE,BE: Request/response (REST etc.)
  FE->>BE: Any new notifications?
  BE-->>FE: No
  FE->>BE: Any new notifications?
  BE-->>FE: Yes, 1 new
  Note over FE,BE: WebSocket
  FE->>BE: Open channel (HTTP Upgrade)
  BE-->>FE: Channel established
  BE->>FE: New notification (server-initiated)
  FE->>BE: Chat message
  BE->>FE: Chat message from friend
```

### Comparison snapshot

| Style | Transport | Contract | Typical consumer |
|-------|-----------|----------|------------------|
| REST | HTTP/1.1-2 | OpenAPI / ad hoc JSON | Browsers, public devs |
| GraphQL | HTTP | GraphQL schema | Product-facing apps |
| gRPC | HTTP/2 | `.proto` files | Internal microservices |
| SOAP | HTTP(S) | WSDL/XSD | Legacy enterprise |
| WebSockets | Persistent TCP after HTTP Upgrade | App-defined messages | Chat, notifications, live updates |

Many real systems are **hybrid**: gRPC inside the cluster, REST/GraphQL at the edge via a gateway that translates protocols.

## Worked example

Alien Bank's **mobile app** might use GraphQL or a BFF aggregating REST calls to render an account dashboard in one request. **Fraud scoring** and **ledger posting** communicate via **gRPC** with tight deadlines and binary payloads. A **credit bureau** still exposes **SOAP**, so the integration team wraps it behind an internal REST facade so modern services never parse raw XML.

## Trade-offs

| Pick REST at the edge when... | Pick gRPC inside when... |
|-----------------------------|-------------------------|
| You need universal HTTP tooling | You need performance + streaming |
| Caching and CDNs matter | Both ends own the proto |
| Third parties integrate easily | You already run a mesh/gateway |

GraphQL shifts complexity **from clients to servers** (resolver performance, authorization on every field). SOAP trades verbosity for **schema rigidity** some compliance programs expect.

## In interviews / at work

- **Interviews:** State your default ("REST or gRPC at edge/internal") then justify with **clients, latency, and team skills**.
- **Work:** Don't expose gRPC directly to mobile. Use gateway or BFF. Don't use GraphQL for simple CRUD without measuring query cost.
- **Migration:** Wrapping legacy SOAP in a small **anti-corruption layer** is a common strangler pattern.

## Key takeaways

- **REST**: resource-oriented HTTP, the best default for public HTTP APIs.
- **GraphQL**: client-shaped queries. Wins on complex UIs, costs server complexity.
- **gRPC**: typed, fast internal RPC. Pair with gateways for external clients.
- **SOAP**: legacy enterprise XML. Wrap (or convert via middleware) rather than extend when possible.
- **WebSockets**: persistent two-way channel, so the server can push (chat, notifications) instead of clients polling.
- Real architectures **mix styles** by boundary.