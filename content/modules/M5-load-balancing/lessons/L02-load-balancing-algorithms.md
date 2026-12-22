---
id: M5-L02
title: Load Balancing Algorithms
module: M5-load-balancing
clips: ["28-load-balancing-algorithms"]
---

# Load Balancing Algorithms

## Learning goals

- Compare round robin, weighted round robin, least connections, least response time, IP hash, and geo-based routing.
- Recognize when uniform distribution assumptions break (long-lived connections, skew).
- Describe consistent hashing at a high level for dynamic membership.
- Pick a reasonable default algorithm for stateless HTTP APIs.

## Core concepts

The **algorithm** chooses a backend from a healthy pool. No algorithm fixes overload if instances are too small — it only spreads work according to its rules.

```mermaid
flowchart TB
  REQ[Incoming request]
  ALG{Algorithm}
  RR[Round robin]
  WRR[Weighted RR]
  LC[Least connections]
  LT[Least response time]
  IPH[IP hash]
  GEO[Geo-based]
  REQ --> ALG
  ALG --> RR
  ALG --> WRR
  ALG --> LC
  ALG --> LT
  ALG --> IPH
  ALG --> GEO
```

### Round robin

Cycle through backends in order: A → B → C → A. Simple and fair when requests are **homogeneous** and work is **short**. Default for many stateless REST APIs. The LB keeps no per-server state — just a counter for "who is next" — which is why it is so easy to implement.

**Weakness (video example):** if S1 has 4 GB RAM / 16 cores, S2 8 GB / 32 cores and S3 16 GB / 64 cores, round robin still gives each one-third of the traffic. S3 sits partly idle while S1 struggles and may overheat or fail.

### Weighted round robin

Same cycle but backends with higher **weight** receive proportionally more traffic. Use when instances differ in capacity (larger VM, canary with 5% weight, mixed hardware). Video example: S1 (8 GB) weight 1, S2 (16 GB) weight 2, S3 (32 GB) weight 3.

> **Note:** the video describes weighted round robin as "the request goes to the server with the most weight." More precisely, weights set the **proportion** of traffic: with weights 3:2:1, S3 gets 3 of every 6 requests, S2 gets 2 and S1 gets 1 — the heaviest server does not receive every request.

### Least connections

Send the next request to the backend with the **fewest active connections**. Better when request duration varies widely (slow reports, WebSockets, large uploads) because a quiet server may be finishing a heavy job while round robin keeps sending new work elsewhere unevenly. Video example: S1 has 30 connections, S2 has 50 → the next request goes to S1.

Video's disadvantages:

- It counts connections, not their **weight**: 30 heavy AI calls on S1 vs 50 lightweight REST/chat calls on S2 still sends the next request to S1.
- The LB must constantly **track connection counts** for every server.
- It ignores **server capacity**: a small server with 8 connections still beats a large server with 16.

> **Note:** the video says least connections "works very well with sticky sessions" (chat, video streaming, gaming over WebSockets). The accurate idea is that it suits **long-lived connections** such as WebSockets, because it balances *open* connections. Sticky sessions are a separate concept (pinning a user to one server, e.g. via IP hash or cookies).

### Least response time (least time)

Send the next request to the server with the **lowest average response time** (often combined with active connections). Video example: S1 averages 50 ms, S2 averages 10 ms → the next request goes to S2. This reflects real server performance, so it suits latency-sensitive systems like **trading apps and search engines**.

Disadvantages: the LB must continuously measure and average response times for every server (more computation), and traffic **spikes** distort the averages. A fast average does not always mean a bigger machine — it may just be serving cheaper requests.

### IP hash (source IP hash)

Hash client IP → pick backend. Same client tends to hit the same server (**stickiness** without cookies). Fragile behind NAT (many users share one IP) and uneven if a few IPs dominate traffic. Video example: S1 owns hash values 1–10, S2 owns 11–20; a client whose IP hashes to 5 always goes to S1, so session data stays on one server.

Video's disadvantages: if that server fails, the session moves to another server that lacks the data unless it was replicated; and **adding or removing a server** requires reassigning hash ranges, which remaps many clients. That is why the video calls it a fit for legacy monolithic apps — modern systems keep sessions in **JWTs** or a shared store like **Redis**, so any server can serve any request. Mobile clients also change IPs frequently, which breaks IP-based stickiness.

### Geo-based routing

Route users to the server **closest to them** — users in India to the India server, users in the US to the US server — to cut network latency. Google and Facebook route requests to nearby data centers this way. The LB needs to know where each user is and where each server is.

Video's disadvantages: more information for the LB to manage; each region typically needs its own **database** with replication/partitioning; if a region's server fails, traffic must be rerouted to another server that has the user's data; and **VPNs/proxies** can misreport a user's location. In practice geo routing is usually done at the **DNS / global load balancer** layer (GeoDNS, anycast) before a regional LB picks a server.

### Hybrid approaches

The video stresses that real load balancers rarely use a single algorithm — they **combine** them, e.g. IP hash with round robin, or least connections with least response time.

### Consistent hashing (overview)

For caches, shards, or gateways with many nodes: map keys and nodes onto a ring so adding/removing one node only moves a **fraction** of keys (unlike `hash % N`). Virtual nodes smooth load. Full deep dive appears in distributed-data modules; here it matters when LB or proxy layer shards by key (e.g., connection tables, custom gateways).

| Algorithm | Best when | Watch out |
|-----------|-----------|-----------|
| Round robin | Stateless, similar latency | Long requests pile on one host under RR timing |
| Weighted RR | Heterogeneous capacity | Wrong weights starve or overload |
| Least connections | Variable request duration | Connection counting cost; HTTP/2 multiplexing |
| Least response time | Latency-sensitive (trading, search) | Measurement overhead; spikes skew averages |
| IP hash | Simple stickiness without app cookies | NAT skew, hot IPs, remapping on scale |
| Geo-based | Global user base | Per-region data, failover, VPN misrouting |
| Consistent hash | Sharded pools, minimal remapping on scale | Hot keys still hot |

## Worked example

A video upload API: uploads hold connections for minutes. Pure round robin can leave one server with five slow uploads while another is idle. **Least connections** (or queue-aware scheduling) tracks better. A read-only catalog API with 50 ms handlers: **round robin** is fine.

## Trade-offs

Simpler algorithms are easier to reason about and debug. Smarter algorithms need more LB state (connection counts, weights) and can interact badly with **keep-alive** and **HTTP/2** (many streams, one connection). For **canary** releases, weighted routing is explicit; feature flags are an alternative at the app layer.

## In interviews / at work

Default answer for stateless services: **round robin** (or weighted for canaries). Mention **least connections** when you describe long polls, SSE, WebSockets, or heavy tail latency. Mention **consistent hashing** when discussing shard-aware proxies or minimal redistribution on cluster resize — not as a generic HTTP LB default.

## Key takeaways

- Match the algorithm to **request shape** and **instance homogeneity**.
- Round robin + stateless apps is the common interview baseline.
- Least connections helps **long-lived** or **variable-duration** work.
- IP hash gives crude stickiness; prefer app-level session stores (JWT, Redis) when possible.
- Least response time and geo-based routing optimize for latency; production LBs usually combine several algorithms.
- Consistent hashing minimizes remapping when backend **count changes** for keyed traffic.