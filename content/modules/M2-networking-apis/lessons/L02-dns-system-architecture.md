---
id: M2-L02
title: DNS System Architecture
module: M2-networking-apis
clips: ["13-dns-system-architecture"]
---

# DNS System Architecture

## Learning goals

- Name the roles: stub resolver, recursive resolver, root, TLD, and authoritative nameservers.
- Walk the three resolver calls (root → TLD → authoritative) for `telescope.com` and name the three cache locations.
- Explain what a DNS zone is and how subdomains are answered.
- Explain iterative vs recursive queries and why clients rarely talk to authoritative servers directly.
- Connect DNS hierarchy to delegation (NS records) and ownership boundaries between registrars and clouds.
- Reason about failure modes: resolver outages, NXDOMAIN, and partial propagation.

## Core concepts

DNS is a **distributed, hierarchical database**. No single server holds every name. Instead, delegation chains from the root downward.

**Server roles:**

1. **Root nameservers**: index for TLDs (`.com`, `.org`, ...).
2. **TLD nameservers**: index for domains under that TLD (`alienbank.com`).
3. **Authoritative nameservers**: source of truth for a zone (`api.alienbank.com` A records).
4. **Recursive resolver**: does the walking (root → TLD → authoritative) and caches answers for clients.
5. **Stub resolver**: on the client OS, forwards to a configured recursive resolver.

```mermaid
flowchart TB
  subgraph Client
    App[Application]
    Stub[Stub resolver]
  end
  Rec[Recursive resolver]
  Root[Root DNS]
  TLD[.com TLD]
  Auth[Authoritative NS for alienbank.com]

  App --> Stub
  Stub --> Rec
  Rec --> Root
  Rec --> TLD
  Rec --> Auth
  Auth -->|A / CNAME / TTL| Rec
```

### The three-call walk (video walkthrough: `telescope.com`)

Your machine reaches the internet through an **ISP**, and the ISP (or your home **router**) runs a **DNS resolver**. The resolver does the work of turning `telescope.com` into an IP in three calls:

1. **Root server.** Doesn't know `telescope.com`, but knows the **TLDs** (top-level domains: `.com`, `.net`, `.gov`, `.edu`, `.in`, `.uk`, `.us`, ...). It returns the IP of the **TLD server for `.com`**.
2. **TLD server (`.com`).** Still doesn't return the site's IP. It returns the IP of the **authoritative name server** for `telescope.com`.
3. **Authoritative name server.** Holds the actual records and returns the IP of `telescope.com`. These are typically what you configure at your DNS/hosting provider (GoDaddy, Hostinger, Cloudflare, Route 53, ...).

The browser then connects to that IP and fetches the page.

```mermaid
sequenceDiagram
  participant B as Browser / OS
  participant R as DNS resolver (ISP or router)
  participant Root as Root server
  participant TLD as .com TLD server
  participant Auth as Authoritative NS (telescope.com)
  participant Site as telescope.com server

  B->>R: telescope.com?
  R->>Root: telescope.com?
  Root-->>R: ask the .com TLD (its IP)
  R->>TLD: telescope.com?
  TLD-->>R: ask this authoritative NS (its IP)
  R->>Auth: telescope.com?
  Auth-->>R: A record (IP) + TTL
  R-->>B: IP (cached for next time)
  B->>Site: HTTP request to IP
```

**Root servers:** there are **13 root server identities, named A to M**. They are not 13 physical machines. Each letter is served by many machines worldwide (anycast), and the letters are run by different organizations.

> Note: the video says "13 companies" own the root servers. In reality **12 independent organizations** operate the 13 letters (Verisign runs both A and J), across **1,500+ anycast instances**. The takeaway (a small, fixed set of root identities, heavily replicated) is what matters.

**Caching makes this cheap.** The three-call walk happens on a cold lookup. Afterwards the answer is cached. The video names three definite cache locations:

- **Browser** cache,
- **OS** cache,
- **DNS resolver** cache (shared by everyone behind that resolver).

**Zones.** On the authoritative server, a domain and all its subdomains form a **zone**. The `telescope.com` zone contains `telescope.com`, `docs.telescope.com`, `courses.telescope.com`, ... So a lookup for `courses.telescope.com` follows the same root → `.com` TLD → authoritative path, and the authoritative server answers from the telescope zone.

> Precision note: a zone is an administrative slice of the namespace. A subdomain *can* be delegated into its own separate zone (via NS records). By default, subdomains live in the parent's zone as the video describes.

**Delegation** uses **NS records**: parent zone says "ask these nameservers for child names." When you buy a domain and point nameservers to Route 53, Cloudflare, or your corporate DNS, you are changing delegation.

**Iterative lookup:** the recursive resolver asks "where is `.com`?" then "where is `alienbank.com`?" then "what is `api.alienbank.com`?" Each step returns either an answer or a referral to the next level.

### Caching layers

| Layer | What is cached | Typical impact |
|-------|----------------|----------------|
| Browser | Recently visited hostnames | Repeat visits skip the network lookup entirely |
| Application | Rare, sometimes HTTP clients | Bugs when "DNS fixed" but process never re-resolves |
| OS stub | Recent answers | Fast repeat connections on same host |
| Recursive resolver | Answers for all users behind it | ISP/corporate DNS can amplify stale data |
| Authoritative | N/A (source of truth) | You control TTL on published records |

**NXDOMAIN** means "this name does not exist." Fat-fingered hostnames and mis-cut certificates often trace back to NXDOMAIN or a CNAME chain that does not terminate.

## Worked example

Alien Bank hosts public API DNS in a managed provider. The **registrar** still holds the domain registration, but **NS records** delegate `alienbank.com` to the provider's four authoritative nameservers. Platform engineers edit **zone files** (or UI records): `api` → ALIAS to a load balancer, `www` → CNAME to marketing CDN.

Internal microservices might use a **private DNS** zone (`svc.cluster.local` on Kubernetes, or Route 53 private hosted zones). Same concepts (hierarchy and TTL), but scoped to the VPC/cluster.

## Trade-offs

| Approach | When it fits | Watch out |
|----------|--------------|-----------|
| Managed DNS (Cloudflare, Route 53, etc.) | Most production APIs | Vendor lock-in for advanced traffic steering |
| Self-hosted BIND | Custom policies, air-gapped | You operate anycast, DDoS, and patching |
| Geo / latency routing | Multi-region active-active | Complex mental model, so test failover drills |
| DNS-only failover | Simple disaster redirect | TTL + health checks must align, not instant |

Split-horizon DNS (different answers inside corp net vs public internet) solves internal service discovery but confuses debugging if you forget which resolver you are using.

## In interviews / at work

- **Interviews:** Sketch "user → DNS → CDN/LB → API gateway → services." Mention recursive resolvers and TTL when discussing multi-region failover.
- **Work:** Changes go through **delegation chain** + **TTL**. For migrations, lower TTL 24-48h before, then swap records, then restore longer TTL.
- **Observability:** Synthetic checks from multiple regions catch geo-DNS misconfiguration better than a single `dig` from your laptop.

## Key takeaways

- DNS architecture is **hierarchical delegation**, not one global table.
- Cold lookup = **root → TLD → authoritative** (three calls by the resolver). 13 root identities A-M, heavily replicated.
- Answers are cached in the **browser, OS, and resolver**, so the walk is rare.
- A domain and its subdomains form a **zone** on the authoritative server.
- Clients use **recursive resolvers**, and authoritative servers publish records and TTL.
- **NS delegation** is how registrars hand control to your DNS host.
- Failures are often **cache + propagation** problems, so plan TTL and comms accordingly.