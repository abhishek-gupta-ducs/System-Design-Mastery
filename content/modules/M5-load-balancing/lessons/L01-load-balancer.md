---
id: M5-L01
title: Load Balancer
module: M5-load-balancing
clips: ["27-load-balancer"]
---

# Load Balancer

## Learning goals

- Explain why load balancers sit between clients and application servers, and why a single server eventually stops scaling.
- Describe how DNS points clients at the load balancer and name the LB's two core jobs.
- Distinguish client-side versus server-side (reverse proxy) load balancing at a high level.
- Name benefits: scale, availability, maintenance, and SSL termination.
- Sketch where a load balancer fits in a tiered architecture.

## Core concepts

A **load balancer** is a traffic distributor: it accepts connections or requests on one address and forwards them to a **pool** of backend instances. Without it, clients would need to know every server IP, and a single machine caps throughput and becomes a single point of failure for capacity.

```mermaid
flowchart LR
  Clients[Clients / Internet]
  LB[Load balancer]
  S1[App server 1]
  S2[App server 2]
  S3[App server N]
  Clients --> LB
  LB --> S1
  LB --> S2
  LB --> S3
```

**Horizontal scaling**: add more identical servers behind the LB instead of buying a bigger box. The LB plus **routing algorithm** (next lesson) decides which instance gets each request.

### From the video: why and how the LB enters the picture

The instructor's motivation: a single server can only scale so far. If the app is already using a 128 GB machine and traffic keeps growing (users from across the globe), **vertical scaling** runs out. The next step is **multiple servers**, which raises the question of which server a client should call.

With a load balancer, **DNS returns the load balancer's IP address instead of a server's**. The client connects to the LB, and the LB forwards each request to S1, S2 or S3. Those servers may share one database or use separate databases kept in sync through replication or partitioning.

```mermaid
flowchart LR
  U[User: web / mobile] -->|1. resolve name| DNS[DNS]
  DNS -->|2. IP of load balancer| U
  U -->|3. request| LB[Load balancer]
  LB --> S1[Server 1]
  LB --> S2[Server 2]
  LB --> S3[Server 3]
  S1 --> DB[(Database)]
  S2 --> DB
  S3 --> DB
```

The video says a load balancer has **two main jobs**:

1. **Choosing the server** for each request, via load-balancing algorithms (Lesson 2).
2. **Health checks**: knowing how each server is performing so that no server is overloaded or under-utilized and traffic only goes to servers that can handle it (Lesson 3).

> **Note:** the video calls this picture "what a microservice application looks like." Strictly, several copies of the same server behind an LB is **horizontal scaling** of one service, while microservices means splitting the app into separately deployed services (each of which is usually load-balanced this way).

Common placements:

| Placement | Examples | Role |
|-----------|----------|------|
| Edge / DNS | Global load balancing, CDN origins | Geo routing, failover |
| Reverse proxy | NGINX, HAProxy, Envoy, cloud ALB/NLB | Primary app entry |
| Sidecar / mesh | Service mesh data plane | East-west between services |

**Server-side** LB (reverse proxy) is the default in interviews: one hostname (`api.example.com`), TLS often terminates at the LB, backends use private networks.

**High availability:** production LBs run in pairs or as managed multi-AZ services. Health checks (Lesson 3) remove bad backends, and DNS or anycast can shift traffic between regions.

**Session affinity** (sticky sessions): optionally pin a user to one backend. Useful for legacy in-memory session state, but often replaced by shared session stores (Redis) so any server can serve any request.

## Worked example

Alien Bank's mobile API runs on three identical VMs. Users hit `api.alienbank.com`. The cloud load balancer listens on 443, terminates TLS, and forwards HTTP to instances on port 8080. Rolling deploy: drain one instance, deploy, health check passes, repeat. Users see no hostname change.

## Trade-offs

| Benefit | Cost |
|---------|------|
| Elastic capacity | Extra hop latency (usually small) |
| Failure isolation | LB itself must be HA |
| Simpler client config | Operational complexity (pools, certs, rules) |
| Central policy (rate limit, WAF) | Can become bottleneck if undersized |

Undersized LBs show up as elevated latency and connection errors under spike. Capacity planning includes max connections and bytes/s, not only CPU on app servers.

## In interviews / at work

When drawing HLD, place an LB (or API gateway) in front of stateless app tier. Say **stateless** backends when possible. If stickiness is required, justify it and plan failover. Mention **multi-AZ** pools and that databases are usually *not* behind the same round-robin LB without specialized routing.

## Key takeaways

- Load balancers enable **scale out** and **rolling maintenance** behind one stable endpoint.
- DNS resolves to the **load balancer**, not individual servers. The LB's two core jobs are **choosing a server** and **health checking**.
- Reverse proxy LBs are the standard entry point for public APIs and web tiers.
- Pair HA LBs with **health checks** and multiple availability zones.
- Prefer shared session/state stores over sticky sessions when you can.