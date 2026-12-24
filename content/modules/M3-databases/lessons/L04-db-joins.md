---
id: M3-L04
title: DB Joins
module: M3-databases
clips: ["21-db-joins"]
---

# DB Joins

## Learning goals

- Explain how **JOIN** combines rows from two or more tables.
- Choose among **INNER**, **LEFT**, **RIGHT**, and **FULL** joins for a given query need.
- Recognize join-driven **performance** issues (missing indexes, large cartesian products).
- Relate joins to API design patterns (N+1 queries, denormalization, DTO assembly).
- Model the four **relationship types** that joins traverse: one-to-many, many-to-one, many-to-many (junction table), and one-to-one.

## Core concepts

### Relationships first (what the video covers)

The video's "joins" chapter is really about **relationships between tables**: joins exist "to associate two tables" and maintain relationships between entities. Precise terminology: a **relationship** (cardinality) is how rows in two tables relate, enforced with foreign keys. A **JOIN** is the query operation that combines those rows at read time. You design the relationship, then you JOIN across it.

**One-to-many (1:N)**: the most common. `users` (1 Akshay, 2 Gaurav) and `blogs` (id, content, author_id): "HTML" → 1, "AI" → 2, "System Design" → 1. One user row relates to many blog rows.

**Many-to-one (N:1)**: the same relationship read from the other side: many blogs belong to one user. The foreign key always lives on the "many" side (`blogs.author_id`).

**Many-to-many (M:N)**: LMS example, `students` (Akshay, Gaurav) and `courses` (Master Java, Master AI). A student enrolls in many courses and a course has many students. You **cannot** model this with a single FK column. You need a **junction table** (`students_courses`) with `student_id` and `course_id`:

| id | student_id | course_id |
|----|------------|-----------|
| 1 | Akshay | Master Java |
| 2 | Akshay | Master AI |
| 3 | Gaurav | Master Java |
| 4 | Gaurav | Master AI |

The surrogate `id` is optional ("based on your queries and use cases"). Many teams instead use a composite primary key `(student_id, course_id)`, which also prevents duplicate enrollments.

```mermaid
erDiagram
  USERS ||--o{ BLOGS : writes
  STUDENTS ||--o{ STUDENTS_COURSES : enrolls
  COURSES ||--o{ STUDENTS_COURSES : has
  CONTENTS ||--|| VIDEOS : "details in"
```

**One-to-one (1:1)**: content platform with blogs (text), podcasts (audio, e.g. MP3) and videos (MP4). Option 1 is a single `contents` table with a `type` column holding everything, but each type is processed differently and the table becomes heavy, so every filter wades through all types. Option 2 (the video's choice): a lean `contents` table with only **searchable fields** (name, type, keywords, slug) plus a `content_id`, and separate `videos`, `audios`, `blogs` tables holding the actual type-specific data. Row `(content_id = 1, type = video)` maps to exactly one row in `videos` where `id = 1`, which is a one-to-one link.

Notes on that example:

- In practice you store **media files in object storage** (S3/GCS) and keep only URLs and metadata in the database. The "heavy table" problem is mainly about mixing type-specific columns and large blobs.
- A single `content_id` that points to one of three tables depending on `type` is a **polymorphic association**: a normal foreign key cannot enforce it. A common alternative is for each subtype table to use the parent's id as both its PK and FK (`videos.content_id → contents.id`), which the database *can* enforce and is a cleaner 1:1.

### JOIN operations

A **join** relates rows by a predicate, usually equality on key columns:

```sql
SELECT c.name, a.balance
FROM customer c
INNER JOIN account a ON a.customer_id = c.id
WHERE c.id = 7;
```

```mermaid
flowchart LR
  T1[(Table A)]
  T2[(Table B)]
  T1 -->|ON key match| J[Joined result set]
  T2 --> J
```

| Join type | Keeps rows when... | Typical use |
|-----------|------------------|-------------|
| **INNER** | Match exists in both tables | Standard related data |
| **LEFT (OUTER)** | All from left, nulls if no right match | Optional relations |
| **RIGHT (OUTER)** | Mirror of LEFT | Rare, often rewritten as LEFT |
| **FULL (OUTER)** | All from both, nulls where missing | Audits, reconciliation |
| **CROSS** | Cartesian product | Generating combinations, usually accidental |

**INNER JOIN** drops non-matching rows on either side. **LEFT JOIN** keeps every left row, which is useful for "list customers and their latest order, including customers with zero orders" with a careful `WHERE` or aggregation.

Join cost grows with table size and selectivity. Indexes on join columns (`customer_id`, `order.user_id`) are mandatory at scale. An unindexed join on millions of rows becomes an on-call incident.

## Worked example

Support dashboard query: "Show each Alien Bank customer and total balance across accounts."

```sql
SELECT c.id, c.name, COALESCE(SUM(a.balance), 0) AS total
FROM customer c
LEFT JOIN account a ON a.customer_id = c.id
GROUP BY c.id, c.name;
```

`LEFT JOIN` ensures customers with no accounts still appear with total `0`. `INNER JOIN` would hide them.

Querying the video's many-to-many LMS schema takes **two** joins through the junction table:

```sql
SELECT s.fname, c.name
FROM students s
JOIN students_courses sc ON sc.student_id = s.id
JOIN courses c ON c.id = sc.course_id
WHERE c.name = 'Master Java';   -- returns Akshay and Gaurav
```

API anti-pattern: loading 500 customers then issuing 500 queries for accounts (**N+1**). Fixes: single join query, batch `IN (...)` fetch, or materialized view / denormalized `total_balance` updated on write, each with trade-offs.

## Trade-offs

| Choice | Upside | Downside |
|--------|--------|----------|
| Join at read time | Normalized writes stay simple | Heavier queries, index demand |
| Denormalize for reads | Fast single-table reads | Sync logic on updates |
| Multiple round-trips | Simpler ORM code | Latency, DB load multiply |
| Graph / document embed | Fewer joins in store | Cross-entity queries harder |

## In interviews / at work

When you propose a relational schema, interviewers often ask "how would you fetch X for the feed?" That is a join or aggregation question. State indexes you would add on foreign keys.

In code review, flag loops that query inside loops. Explain `EXPLAIN ANALYZE` (Postgres) or equivalent when p95 latency regresses after a feature ships.

## Key takeaways

- Relationships (1:N, N:1, M:N, 1:1) are schema design, and JOINs are how you query across them.
- Many-to-many always needs a junction table, and the FK of a 1:N lives on the "many" side.
- Join type determines whether unmatched rows appear or disappear.
- Index join keys, because unindexed joins do not scale.
- N+1 is a join modeling problem visible in APIs and ORMs.
- Denormalize only when measured read pain exceeds write complexity.