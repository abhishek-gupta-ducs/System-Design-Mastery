---
id: M2-L01
title: DNS
module: M2-networking-apis
clips: ["12-domain-name-service"]
---

# DNS

## Learning goals

- Explain why humans use domain names while machines use IP addresses.
- Distinguish a domain (`telescope.com`) from its subdomains (`docs.telescope.com`).
- Argue why the name→IP list cannot live in every browser or on one central server.
- Describe what DNS records (especially A/AAAA and CNAME) represent.
- Walk through a typical client DNS lookup and where caching helps.
- Relate DNS to latency, failover, and operational incidents you see at work.

## Core concepts

The **Domain Name System (DNS)** is the Internet's phone book: it maps memorable names like `api.alienbank.com` to the numeric addresses and routing hints your stack actually dials.

Humans communicate through **names**, but computers communicate through **IP addresses**. When you type `telescope.com` in the browser, something between your browser/OS and the website has to answer "what IP is `telescope.com`?" That something is **DNS**, the **Domain Name System**.

### Domains and subdomains

- A **domain** is a name like `telescope.com`, `telescope.net`, `google.com`, `facebook.com`.
- A **subdomain** lives under a domain: `docs.telescope.com`, `courses.telescope.com`. The parent domain acts as an **umbrella** under which you create subdomains when needed.
- Neither is understood by machines directly. Both must be resolved to IP addresses before a connection can be made.

### Why not just store the list somewhere simple?

The video walks through two naive designs and why they fail:

1. **Ship the full name→IP list inside every browser.** There are **more than 350 million** registered domains, and a browser cannot know which sites you will visit. Storing all of them makes the browser heavy and slow. Worse, mappings change: if the site owner moves hosting (the video's example is moving from GoDaddy to Google Domains), the IP can change, and every browser everywhere would need an update.
2. **Keep one giant table on a single server.** A table of `domain → IP` (e.g. `google.com → 1.2.3.4`) for hundreds of millions of names is too much for one machine, and it is a **single point of failure**. If that server breaks, nobody can reach any website or API, because everything depends on name resolution.

> Note: strictly, changing **registrar** (where you bought the name) does not by itself change your IP. The IP changes when you move **hosting**/servers. The design point stands either way: mappings change and clients must not hard-code them.

The answer is a **distributed, hierarchical, cached** system, covered in the next lesson, *DNS System Architecture*.

Without DNS, every client would need hard-coded IPs. That breaks the moment you move a service behind a load balancer, spin up a new region, or fail over during an outage. DNS is also on the critical path for almost every user request. If resolution is slow or wrong, everything downstream looks broken.

**Key ideas:**

| Term | Meaning |
|------|---------|
| **Domain** | Hierarchical name (`alienbank.com`, `api.alienbank.com`) |
| **Record** | A row in DNS (A, AAAA, CNAME, MX, TXT, ...) |
| **TTL** | Time-to-live: how long resolvers may cache an answer |
| **Resolver** | Software (OS stub, `systemd-resolved`, corporate DNS) that asks authoritative servers on your behalf |

Common record types you'll cite in design reviews:

- **A / AAAA**: IPv4 / IPv6 address for a hostname.
- **CNAME**: alias: "this name is really that other name" (useful for CDNs and managed endpoints).
- **TXT**: arbitrary text (SPF, domain verification, sometimes feature flags).

### Typical resolution flow

```mermaid
sequenceDiagram
  participant App as Client app
  participant Stub as OS stub resolver
  participant Rec as Recursive resolver (ISP/8.8.8.8)
  participant Auth as Authoritative DNS
  participant Origin as Origin / LB IP

  App->>Stub: getaddrinfo("api.alienbank.com")
  Stub->>Rec: query A record
  alt Cache hit (TTL valid)
    Rec-->>Stub: cached IP
  else Cache miss
    Rec->>Auth: iterative queries (.com → alienbank.com → api)
    Auth-->>Rec: A record + TTL
    Rec-->>Stub: IP address
  end
  Stub-->>App: IP(s)
  App->>Origin: TCP/TLS to IP (often via LB)
```

Caching at the stub, recursive resolver, and sometimes in-application layers cuts repeated lookups, but **stale TTL** is why "we changed DNS" does not instantly fix production for everyone.

## Worked example

Your mobile app calls `https://api.alienbank.com/v1/accounts`. Before TLS even starts, the device resolves the hostname. Operations has pointed the **A record** at an anycast IP fronting a global load balancer. Individual API pods have private IPs that customers never see.

During a region failover, the team updates DNS (or a health-checked DNS/LB integration) to prefer healthy edges. Mobile clients with cached answers may still hit the old region until TTL expires, so runbooks often pair DNS changes with **lower TTL** ahead of maintenance and communicate expected propagation delay.

## Trade-offs

| Choice | Upside | Downside |
|--------|--------|----------|
| Long TTL | Fewer lookups, lower DNS QPS, snappier repeat connections | Slow propagation when you need to redirect traffic |
| Short TTL | Faster cutover on failover | More DNS load, slightly higher tail latency on cold clients |
| CNAME to CDN/vendor | Simple ops, vendor manages edges | Less direct control, debugging indirection |
| Multiple A records | Simple load spread / basic failover | Clients pick unpredictably, not a substitute for a real LB |

DNS is **eventually consistent** in practice: not every resolver refreshes at the same instant. Design APIs and clients assuming resolution and routing can be briefly asymmetric across geography.

## In interviews / at work

- **Interviews:** When you draw a mobile/web client talking to a backend, mention DNS as the first hop after the user action, especially for global products (CDN, geo DNS, multi-region).
- **On call:** "DNS changed but users still see errors" → check TTL, resolver cache, and whether the app pins connections (HTTP keep-alive to old IPs).
- **Security:** DNS spoofing/cache poisoning is mitigated by DNSSEC in some zones. Most teams also rely on TLS certificate validation (hostname must match cert).

## Key takeaways

- Humans use **names**, machines use **IPs**, and DNS (Domain Name *System*) bridges them.
- A domain is an umbrella for **subdomains** (`docs.telescope.com`, `courses.telescope.com`).
- 350M+ domains and changing IPs rule out a list in every browser. A single central server would be a **single point of failure** for the whole internet.
- DNS translates **names to routable targets**, and it is required for almost every external API call.
- **TTL controls cache freshness**, a core knob for failover and incident response.
- **A/AAAA vs CNAME** shows up constantly in CDN and cloud designs.
- Treat DNS as part of **latency and availability**, not as invisible infrastructure.