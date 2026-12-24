---
id: M5-L04
title: L4 vs L7 Load Balancing
module: M5-load-balancing
clips: []
---

# L4 vs L7 Load Balancing

## Learning goals

- Define **Layer 4** (transport) versus **Layer 7** (application) load balancing in the OSI model.
- List what each layer can route on and what must stay opaque to L4.
- Decide when TLS termination, path routing, or HTTP headers matter.
- Map cloud terms (NLB vs ALB) to layers.

## Core concepts

Load balancers operate at different depths in the network stack:

```mermaid
flowchart TB
  subgraph L7 [Layer 7 - Application]
    H[Host, path, headers, cookies, HTTP method]
  end
  subgraph L4 [Layer 4 - Transport]
    T[TCP/UDP, IP, port]
  end
  Client --> L7
  L7 --> L4
  L4 --> Backend
```

### Layer 4 load balancing

Forwards **TCP/UDP** flows based on **IP and port** (and sometimes packet fields). It does not parse HTTP. Characteristics:

- Very high throughput, low per-connection CPU.
- **Connection-level** stickiness (same TCP flow → same backend).
- **TLS passthrough** possible (encrypted bytes forwarded unchanged).
- Cannot route `GET /api` to a different pool than `GET /static` without separate listeners.

Examples: hardware L4 switches, cloud **Network Load Balancers (NLB)**, HAProxy in TCP mode.

### Layer 7 load balancing

Terminates or inspects **application protocols** (HTTP/HTTPS, gRPC with appropriate proxy). Routes on:

- Hostname (`api.example.com` vs `www.example.com`)
- Path prefix (`/v1/*`, `/admin/*`)
- Headers (`X-Canary: true`), cookies, JWT claims (with care)
- HTTP method or content type

Can **terminate TLS** at the LB, attach client certificates, inject tracing headers, enforce redirects, and apply WAF rules.

Examples: NGINX, Envoy, HAProxy HTTP mode, cloud **Application Load Balancers (ALB)**.

| Dimension | L4 | L7 |
|-----------|----|----|
| Routing keys | IP, port, (SNI passthrough with some L4) | URL, host, headers |
| TLS | Passthrough or offload at separate tier | Common termination point |
| Performance | Excellent for raw throughput | More CPU per request |
| Observability | Bytes, connections | Status codes, paths, latency per route |
| WebSockets | TCP proxy works | HTTP upgrade aware in L7 proxies |

### When to use which

- **L4** front door for extreme connection counts, gaming UDP, database proxy TCP, or TLS passthrough to backends that must see client certs end-to-end.
- **L7** for typical REST/GraphQL APIs, path-based microservice routing, canary by header, and central TLS + HTTP policy.
- **Stacked**: L4 NLB → L7 Envoy fleet → apps is common at scale (L4 spreads connections, L7 enriches routing).

## Worked example

One company runs `www` static assets and `api` on different Kubernetes services behind one public IP. An **ALB (L7)** uses host-based rules: `api.example.com` → API service, `www.example.com` → CDN origin. A gaming matchmaking service uses **UDP L4** NLB with millions of short packets, so L7 HTTP parsing would be irrelevant.

## Trade-offs

L7 power brings **complexity** (rule ordering, body buffering limits, request size attacks). Misconfigured buffering can break streaming. L4 simplicity means **routing logic moves to clients or DNS** (multiple hostnames) or to an additional L7 hop.

**gRPC** and **HTTP/2** need L7-aware proxies for advanced routing, but blind TCP forward still works for many deployments.

## In interviews / at work

Name the layer when you propose a component: "**L7 reverse proxy** for path-based routing and TLS termination." Ask about **TLS** end-to-end requirements, **WebSockets**, and whether routing is **host/path** or only **port**. In AWS/GCP/Azure interviews, tie NLB≈L4 and ALB≈L7 as shorthand, noting vendor nuance.

## Key takeaways

- **L4** = fast connection forwarding, and **L7** = HTTP-aware routing and policy.
- Most product APIs use **L7** (or L7 behind L4) for host/path rules and TLS offload.
- Choose L4 when the protocol is not HTTP or when you need maximum connection efficiency with minimal inspection.
- Layer choice affects **stickiness**, **observability**, and **deploy/canary** tactics.