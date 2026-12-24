---
id: M2-L07
title: API Versioning, Idempotency, Pagination
module: M2-networking-apis
clips: []
---

# API Versioning, Idempotency, Pagination

## Learning goals

- Choose a versioning strategy (URL, header, content negotiation) with clear migration paths.
- Implement idempotency for write APIs so retries do not duplicate side effects.
- Design pagination that scales to large collections without melting databases.
- Apply these patterns in interviews and on real services behind gateways and mobile clients.

## Core concepts

These three topics separate **demo APIs** from **production APIs** you can evolve under load.

### API versioning

You will ship breaking changes. Versioning tells consumers **which contract** they are speaking.

| Strategy | Example | Pros | Cons |
|----------|---------|------|------|
| **URL path** | `/v1/accounts` | Obvious, easy to route at gateway | URL proliferation |
| **Header** | `Accept: application/vnd.alienbank.v2+json` | Clean URLs | Harder to test in browser bar |
| **Query param** | `/accounts?api-version=2` | Simple | Easy to forget, caching quirks |

Practical playbook:

1. Prefer **additive** changes in the same version (new optional fields).
2. Run **v1 and v2 in parallel** during migration, and deprecate with dates.
3. Document sunset, and metric **traffic on old version** before removal.

### Idempotency

**Idempotent** operations produce the same logical outcome if applied once or many times (with the same key). Critical for payments, bookings, and inventory.

Pattern for `POST`:

1. Client sends `Idempotency-Key` (UUID per user action).
2. Server stores `(key → response)` for 24-72h (or until terminal state).
3. On duplicate key: return **stored response** with same status code (usually `201` or `200`).

Without this, mobile networks and gateway timeouts cause **duplicate writes**, the hardest bugs to unwind.

Also use natural idempotency where possible: `PUT` to a client-chosen resource ID, or `DELETE` twice should end at "gone."

### Pagination

Never return unbounded lists. Common patterns:

**Offset/limit**: `?offset=100&limit=50`

- Simple for UI page numbers.
- **Bad at scale:** large offsets scan/skip many rows (DB cost grows).

**Cursor (keyset)**: `?cursor=eyJpZCI6...&limit=50`

- Cursor encodes last-seen sort key (`created_at`, `id`).
- Stable under concurrent inserts, and works with indexes.
- **Trade-off:** no random access to "page 47" without cost.

**Time-based**: common for feeds and audit logs with `since` tokens.

Expose **`next_cursor`** (or `Link` header) in responses, and document sort order. Default `limit` with a **max cap** (e.g. 100).

## Worked example

Alien Bank ships **transactions v2** with cursor pagination on `(posted_at, id)` while v1 offset API remains for one partner quarter. New mobile uses `/v2/transactions?limit=25`.

Transfer `POST` requires `Idempotency-Key`. Support sees duplicate keys in logs returning the original `trf_8xk29` instead of creating `trf_8xk30`. That is expected behavior after a client retry storm during a partial outage.

## Trade-offs

| Versioning | Idempotency store | Pagination |
|------------|-------------------|------------|
| Parallel versions cost ops surface | Needs TTL + storage | Cursors need stable sort index |
| Forced upgrades anger partners | Keys must be scoped per auth principal | Offsets simpler for admin UIs only |

At the gateway, enforce **max limit**, reject duplicate idempotency keys with conflicting bodies (`409`), and route `/v1` vs `/v2` to different upstream clusters during strangler migrations.

## In interviews / at work

- **Interviews:** When designing Twitter/feed/ledger APIs, say **cursor pagination** and **idempotent writes** without being prompted. That signals production experience.
- **Work:** Load-test pagination with realistic cursors, because offset APIs often pass tests until production data grows.
- **Compliance:** Idempotency logs are evidence for **exactly-once business outcomes** (even though network is at-least-once).

## Key takeaways

- **Version explicitly**, favor additive changes, and sunset with metrics.
- **Idempotency keys** make `POST` safe to retry, and are mandatory for money movement.
- **Cursor pagination** scales, while offset is for small or internal tools only.
- These patterns belong in the **first** API review, not a late hardening sprint.