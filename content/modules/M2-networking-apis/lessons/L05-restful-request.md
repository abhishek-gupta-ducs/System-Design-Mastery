---
id: M2-L05
title: RESTful Request
module: M2-networking-apis
clips: ["16-restful-request"]
---

# RESTful Request

## Learning goals

- Read and write basic JSON (key-value pairs, with string, number, boolean, object, array, null).
- Define an endpoint as **method + path** and design CRUD endpoints for a resource.
- Choose between PUT and PATCH, nested paths and query parameters, and path vs query vs body.
- Decompose an HTTP request: line, headers, and body.
- Map REST verbs to safe/idempotent semantics and when to use each.
- Trace the lifecycle from client through DNS, TLS, load balancer, to your handler.
- Spot common production mistakes: wrong verb, missing auth headers, and unbounded payloads.

## Core concepts

A **RESTful request** is an HTTP message that names a **resource** and an **action** (mostly via method). Designing requests well makes caching, retries, and monitoring predictable.

REST (Representational State Transfer) is a way for two ends (frontend ↔ backend, or one application ↔ another) to transfer data. It is the most widely used API style, so you will work with it whatever your seniority.

### JSON in one minute

REST APIs normally exchange **JSON**: objects (`{}`) and arrays (`[]`) holding **key-value pairs**, separated by commas.

```json
{
  "name": "Akshay",
  "age": 27,
  "isPremium": true,
  "address": { "city": "Pune" },
  "tags": ["java", "system-design"],
  "nickname": null
}
```

Allowed value types: **string, number, boolean, nested object, array, and `null`** (use `null` when a field has no value and let the consumer handle it).

### Endpoint = method + path

```text
https://mysite.com/api/v1/users
└─ domain ─┘└api┘└ver┘└resource┘
```

- The **path** (URL) names a **resource**: an entity such as `users`, `products`, `coupons`.
- The **method** says what to do with it. **Method + path together form an endpoint.**
- Convention in discussions: drop the domain, `/api` and version and write just `GET /users`.
- Name resources as **plural nouns**: `/blogs`, not `/blog`.

**CRUD on users (video example):**

| Endpoint | Meaning | Body? |
|----------|---------|-------|
| `GET /users` | List users | No |
| `GET /users/1` | Get user with ID 1 | No |
| `POST /users` | Create a user | Yes (JSON user) |
| `PUT /users/1` | **Replace** user 1 entirely | Yes (full object) |
| `PATCH /users/1` | **Partially update** user 1 | Yes (only changed fields) |
| `DELETE /users/1` | Delete user 1 | No |

### PUT vs PATCH

Say user 1 is `{ "id": 1, "name": "Akshay", "username": "akshay", "age": 27 }` and you only want to change the username to `ak`.

- `PUT /users/1` with `{ "username": "ak" }` **replaces the whole entity**, so `name` and `age` end up default/`null`. With PUT you must send the **entire** object.
- `PATCH /users/1` with `{ "username": "ak" }` updates **only that field**. Prefer PATCH for partial updates.

### Nested resources vs filtering

Blog site entities: **users**, **blogs**, **comments** (a user comments on a blog, so no blog, no comment).

- `GET /blogs/{blogId}/comments`: all comments on a blog.
- `GET /users/{userId}/comments`: all comments by a user.
- `PATCH /comments/{commentId}`, `DELETE /comments/{commentId}`: act on one comment directly.

**Rule of thumb from the video:**

- **Clear, direct relationship** between two entities → **nest** in the path (`/blogs/42/comments`), not `/comments?postId=42`.
- **Complex relationships, filtering, sorting, pagination** → **query parameters**, e.g. an e-commerce listing `GET /products?color=red&minPrice=500&maxPrice=2000&page=2`. Long nested paths for these get unmanageable.

> Note: the video also mentions passing filter criteria in a request **body**. For reads, prefer query parameters, because `GET` bodies have no defined semantics and many proxies, caches and clients drop them. If a filter is too complex for a URL, use a dedicated `POST /products/search` endpoint.

### Where does request data go? Path, query, or body

| Location | Use for | Example |
|----------|---------|---------|
| **Path** | Unique identifiers only: ID or **slug** | `/users/1`, `/blogs/what-is-java` |
| **Query params** | Filtering, sorting, search, pagination | `/blogs?sort=desc`, `/blogs?q=java` |
| **Body** | Payloads and **sensitive data** | `POST /login` with `{ "username", "password" }` |

A **slug** is a short, unique, human-readable identifier for a post (e.g. `what-is-java`).

Path and query values are visible in URLs, so never put secrets (passwords, tokens) there.

> Note: the video says the body is "not exposed at all". More precisely: the body only stays confidential because of **HTTPS/TLS** (which encrypts the URL too). The real reason to keep secrets out of URLs is that URLs leak into **server/proxy logs, browser history, and `Referer` headers**. Over plain HTTP, the body is just as readable as the URL.

### A full request

Putting it together: **method, path, metadata (headers), body**:

```http
POST /api/v3/users HTTP/1.1
Host: mysite.com
Content-Type: application/json

{"name": "Akshay", "username": "akshay"}
```

`Content-Type` tells the server how to parse the body. It is `application/json` here, but XML (`application/xml`) and newer formats are also possible.

### Request structure (production example)

```http
POST /v1/transfers HTTP/2
Host: api.alienbank.com
Authorization: Bearer eyJhbGciOi...
Content-Type: application/json
Idempotency-Key: 7f3c8a2e-...
X-Request-Id: req_01HQ...

{"fromAccount":"acc_123","toAccount":"acc_456","amount":2500,"currency":"USD"}
```

- **Request line**: method, path, HTTP version.
- **Headers**: metadata (auth, content type, tracing, idempotency).
- **Body**: payload for `POST`, `PUT`, `PATCH`, usually empty for `GET`.

### HTTP methods (REST semantics)

| Method | Safe? | Idempotent? | Typical use |
|--------|-------|-------------|-------------|
| GET | Yes | Yes | Read resource or collection |
| HEAD | Yes | Yes | Read metadata only |
| PUT | No | Yes | Replace resource at URL |
| PATCH | No | No* | Partial update |
| POST | No | No | Create or non-idempotent action |
| DELETE | No | Yes | Remove resource |

\*PATCH idempotency depends on patch document design, so treat it as non-idempotent unless you enforce it.

Use **nouns in paths** (`/accounts/{id}`), not verbs (`/getAccount`). Query parameters filter collections: `/transactions?from=2024-01-01&limit=50`.

### Request lifecycle

```mermaid
sequenceDiagram
  participant Client as Client / SDK
  participant DNS as DNS resolver
  participant Edge as CDN or LB
  participant GW as API gateway
  participant Svc as Service handler

  Client->>DNS: Resolve api.alienbank.com
  DNS-->>Client: IP address
  Client->>Edge: TLS handshake + HTTP request
  Edge->>GW: Forward (maybe terminate TLS)
  GW->>GW: AuthN/Z, rate limit, WAF
  GW->>Svc: Routed request + headers
  Svc->>Svc: Validate body, business logic
  Svc-->>GW: HTTP response
  GW-->>Edge: Response
  Edge-->>Client: Response
```

**Headers engineers rely on in production:**

- `Authorization`: credentials (Bearer JWT, API key schemes).
- `Content-Type` / `Accept`: serialization negotiation.
- `Idempotency-Key`: dedupe retries on writes.
- `X-Request-Id` / trace context: correlate logs across hops.

## Worked example

Mobile initiates a transfer: `POST /v1/transfers` with JSON body and an **Idempotency-Key** generated once per user tap. The gateway validates JWT scopes (`transfers:write`), attaches an internal user ID header, and forwards to the transfers service. The service checks idempotency store before debiting accounts, so a timeout retry from the client does not double-charge.

## Trade-offs

| Design | Benefit | Cost |
|--------|---------|------|
| Fat JSON bodies | One round trip | Validation complexity, versioning pain |
| Query-only GET | Cacheable | URL length limits, logging sensitivity |
| PUT vs PATCH | Clear replace vs partial | Clients must know which semantics you guarantee |
| Custom headers for auth context | Clean domain body | Coupling to gateway, so document for partners |

`POST` for everything avoids thinking but breaks HTTP caching and obscures idempotency expectations. Interviewers notice.

## In interviews / at work

- **Interviews:** Narrate the **full path** (DNS → TLS → LB → gateway → service) when asked how a REST call works.
- **Work:** Enforce max body size at gateway, reject unknown `Content-Type`, and log method + route template, not raw bodies with PII.
- **Retries:** Only automatically retry **safe** methods unless you implement idempotency keys for writes.

## Key takeaways

- An **endpoint = method + path**, and paths are **plural nouns** (`/users`, `/blogs`).
- **PUT replaces** the whole resource (missing fields reset), while **PATCH updates** only sent fields.
- **Nest** for clear parent-child relationships (`/blogs/{id}/comments`). Use **query params** for filtering, sorting, search, pagination.
- **Path** = unique IDs/slugs, **query** = filter/sort, **body** = payloads and secrets (protected by HTTPS, kept out of logs).
- REST requests are **HTTP messages**: method, path, headers, and optional body must align with semantics.
- **GET safe, PUT/DELETE idempotent, POST not**, which drives caching and retry policy.
- The **lifecycle** crosses DNS, TLS, edge, gateway, and handler, and each hop adds latency and failure modes.
- **Idempotency and tracing headers** belong in request design, not as afterthoughts.