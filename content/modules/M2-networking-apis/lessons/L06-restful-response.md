---
id: M2-L06
title: RESTful Response
module: M2-networking-apis
clips: ["17-restful-response"]
---

# RESTful Response

## Learning goals

- Interpret HTTP status codes as part of your API contract, not generic web pages.
- Map each request type (GET list, GET one, POST, DELETE) to its typical success and failure codes.
- Explain why response bodies should be wrapped in an object rather than returned as a bare array.
- Design consistent JSON error bodies that clients and SREs can act on.
- Use headers for caching, rate limits, and pagination metadata.
- Connect response design to retries, monitoring, and client UX.

## Core concepts

The **response** completes the contract: status, headers, and body tell the client what happened and what to do next.

### Status code families

| Range | Meaning | API examples |
|-------|---------|--------------|
| 2xx | Success | `200 OK` (read/update), `201 Created` + `Location`, `204 No Content` |
| 3xx | Redirection | `301` permanent move, `302` temporary redirect, `304 Not Modified` with caching |
| 4xx | Client error | `400` validation, `401` unauthenticated, `403` forbidden, `404` missing, `409` conflict, `429` rate limited |
| 5xx | Server error | `500` unexpected, `502/503` upstream/gateway, `504` timeout |

### The core codes the video asks you to know

| Code | Name | When to use (video framing) |
|------|------|-----------------------------|
| `200` | OK | Everything worked as expected |
| `201` | Created | A new entity was created (e.g. `POST /users`) |
| `204` | No Content | Worked, but nothing to return, e.g. a successful delete |
| `301` | Moved Permanently | Permanent redirect |
| `302` | Found | Temporary redirect |
| `400` | Bad Request | Request data is wrong: validation failure, missing required field |
| `401` | Unauthorized | Caller is **not authenticated** (no/invalid credentials) |
| `403` | Forbidden | Authenticated but **not allowed**, e.g. on an LMS, opening a lesson of a course you haven't enrolled in |
| `404` | Not Found | Wrong URL or the resource (e.g. that ID) doesn't exist |
| `500` | Internal Server Error | Something broke in the backend (bug, missing data, DB connection). Don't expose details to users. **Log them** and fix from the logs |

> Note on 401 vs 403: the video describes 401 as "not authorized" and, in its DELETE example, uses 401 when a user "is not allowed to delete" a record. Industry consensus (RFC 9110): **401 = not authenticated** (who are you?), **403 = authenticated but not permitted** (I know you, but you can't do this). A logged-in user lacking delete permission should get **403**.

**Be precise:** `404` vs `403` is a security/product choice (hide existence vs admit denial). `409` fits duplicate idempotency keys or version conflicts.

### Response structure

```http
HTTP/2 201 Created
Content-Type: application/json
Location: /v1/transfers/trf_8xk29
X-RateLimit-Remaining: 42
Cache-Control: no-store

{
  "id": "trf_8xk29",
  "status": "pending",
  "createdAt": "2024-06-01T12:00:00Z"
}
```

### Response body: always return an object

A response body may be an array, an object, or nested objects, but the video's recommendation is: **never return a bare array, always wrap the payload in an object.**

Not recommended:

```json
[ { "id": 1, "name": "Akshay" }, { "id": 2, "name": "Riya" } ]
```

Recommended:

```json
{
  "users": [ { "id": 1, "name": "Akshay" }, { "id": 2, "name": "Riya" } ],
  "userCount": 29
}
```

Why: tomorrow you may need to add metadata (a count, pagination cursor, warnings). With a wrapping object you just **add a key** and existing clients keep working. With a top-level array you'd have to change the whole response shape, which is a breaking change. The same applies to single resources: return `{ "user": { ... } }` rather than the bare user object.

### Request → response map (video summary)

| Request | Typical success | Typical failures |
|---------|-----------------|------------------|
| `GET /users` | `200` + `{ "users": [...] }` | `401`/`403` |
| `GET /users/1` | `200` + `{ "user": {...} }` | `404` if ID not in DB |
| `POST /users` (body) | `201` + new ID or created object (some APIs use `200`) | `400` invalid body, `500` backend failure |
| `DELETE /users/1` | `200` with body, or `204` with no body | `404` missing, `401` unauthenticated, `403` not permitted |

> Notes where the video is loose: (1) it says a POST body whose "format doesn't sync" can yield `500`. Malformed or invalid input is a **client error** and should be `400` (or `415 Unsupported Media Type` / `422 Unprocessable Content`). Reserve `500` for genuine server faults. (2) It says a DELETE blocked by unhandled dependencies can return `500`. That is a backend bug. When deletion is refused because other records depend on it, return **`409 Conflict`** with an explanatory error code.

### Error envelope (pattern)

```json
{
  "error": {
    "code": "INSUFFICIENT_FUNDS",
    "message": "Available balance is less than transfer amount.",
    "requestId": "req_01HQ...",
    "details": [{ "field": "amount", "issue": "exceeds_limit" }]
  }
}
```

Stable **`code`** strings beat prose for client branching, and **`requestId`** links to logs for support and incidents.

### Caching and pagination headers

- `ETag` + `If-None-Match` → `304` saves bandwidth on reads.
- `Cache-Control` → who may cache (`public`, `private`, `max-age`).
- `Link: <...>; rel="next"` or cursor fields in JSON for collections.
- `Retry-After` on `429`/`503` guides backoff.

## Worked example

Alien Bank's `GET /v1/accounts/{id}` returns `200` with account JSON and short `Cache-Control: private, max-age=30` for mobile. A stale ETag triggers `304`, so the app keeps its cached UI shell.

`POST /v1/transfers` returns `201` with body and `Location`. On duplicate **Idempotency-Key**, the API returns **`200` or `409`** with the original transfer. Pick one policy and document it. Fraud blocks return `403` with code `TRANSFER_BLOCKED` so the app shows a specific message without parsing free text.

## Trade-offs

| Choice | Upside | Downside |
|--------|--------|----------|
| Rich error details | Faster client debugging | Leakage risk, so sanitize for public APIs |
| Always `200` + error field in body | Legacy client compatibility | Breaks HTTP semantics, caches, and tooling |
| Verbose 5xx messages to clients | - | Exposes internals, so log details server-side only |
| Hypermedia (HATEOAS) | Discoverable flows | Heavier payloads, uneven client support |

Align **retry policy** with status: retry `429`/`503` with backoff, do not retry `400`/`401`/`403` without user action, and retry `POST` only with idempotency.

## In interviews / at work

- **Interviews:** Propose a **status + error code** matrix for login, rate limits, and dependency outages.
- **Work:** Dashboard **4xx vs 5xx** separately, because spikes mean different fixes. Alert on 5xx SLO burn, not every 404.
- **Versioning:** Additive JSON fields are safe, but removing or retyping fields needs version bumps or feature flags.

## Key takeaways

- Know the core set: **200, 201, 204, 301, 302, 400, 401, 403, 404, 500**, and that 401 is *unauthenticated*, 403 *forbidden*.
- **Wrap response bodies in an object** (`{ "users": [...] }`), never a bare array, so you can add fields without breaking clients.
- Status codes are **part of the API**. Clients and proxies depend on them.
- Errors need **stable machine codes**, human messages, and **request IDs**.
- Headers carry **caching, rate limits, and pagination**, not only JSON bodies.
- Response design drives **retries, UX, and observability**, so design it with requests.