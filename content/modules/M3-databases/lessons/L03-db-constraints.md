---
id: M3-L03
title: DB Constraints
module: M3-databases
clips: ["20-db-constraints"]
---

# DB Constraints

## Learning goals

- Name common constraint types and what each protects in production.
- Explain **referential integrity** and why foreign keys beat "hope the app checks."
- Anticipate migration and performance implications of constraints.
- Use constraints as **defense in depth** alongside application validation.

## Core concepts

**Constraints** are rules the database enforces on every insert and update. They turn implicit business rules into hard guarantees that survive buggy deploys, race conditions, and alternate code paths (batch jobs, admin scripts).

| Constraint | Purpose | Example |
|------------|---------|---------|
| **PRIMARY KEY** | Uniquely identifies a row | `account.id` |
| **FOREIGN KEY** | Valid reference to parent row | `account.customer_id → customer.id` |
| **UNIQUE** | No duplicate values in column(s) | `users.email` |
| **NOT NULL** | Value required | `order.total_cents` |
| **CHECK** | Row-level predicate | `balance >= 0` |
| **DEFAULT** | Value used when the insert omits the column | `role DEFAULT 'student'` |

```mermaid
flowchart TB
  APP[Application validation]
  DB[(Database constraints)]
  APP -->|first line| Ins[INSERT / UPDATE]
  Ins --> DB
  DB -->|reject invalid| ERR[Error to client]
  DB -->|accept| OK[Committed row]
```

**Referential integrity** via foreign keys prevents orphan rows: you cannot delete a customer who still has accounts (unless you define `ON DELETE CASCADE`, which is a deliberate (and dangerous) product choice).

Composite uniqueness is common: `(tenant_id, external_id)` UNIQUE in multi-tenant SaaS so each customer's ids do not collide globally.

**Indexes** often back primary and unique constraints. Adding constraints on huge tables may lock or rewrite, so plan online migrations in production.

### From the video

The instructor frames constraints as the database-side partner of **form validation**: users arrive from different backgrounds and geographies, and "every wrong or faulty data is of no use." The six constraints covered, with the video's examples:

| Constraint | Video example |
|------------|---------------|
| **UNIQUE** | `username`: like Instagram or Gmail, if `abc` is taken, a second user cannot register `abc` (the app then suggests variants with extra characters). |
| **NOT NULL** | `first_name`: required because we address the user by it. Without a constraint, a column's default value is `NULL`. |
| **PRIMARY KEY** | `id`: `WHERE id = 3` returns exactly one row, and the PK is also what other tables store as a foreign key. |
| **CHECK** | Phone numbers contain only digits, and first name length ≥ 2 (the shortest real name the instructor knows is "Om"). |
| **FOREIGN KEY** | Blog example below. |
| **DEFAULT** | A subscription `plan` defaults to `free`. On an LMS most users are learners, so `role` defaults to `student` and is later updated to `trainer` or `admin` for the few who need it. |

**Foreign key example (blog):** an `authors` table holds `1 Akshay Agarwal` and `2 Gaurav`. A `posts` table has `id`, `content`, and `author_id`. Post "HTML" stores `author_id = 1` and post "AI" stores `author_id = 2`. Instead of copying the author's details into every post, the post stores only the author's **primary key**, which acts as a **foreign key** there.

```mermaid
erDiagram
  AUTHORS ||--o{ POSTS : writes
  AUTHORS {
    int id PK
    string first_name
    string last_name
  }
  POSTS {
    int id PK
    string content
    int author_id FK
  }
```

**Corrections to the video:**

- **DEFAULT is not the same as NOT NULL.** The video describes DEFAULT as a field "where null is not an option." In SQL, `DEFAULT` only supplies a value when the insert **omits** the column. An explicit `NULL` is still accepted unless the column is also `NOT NULL`. Use both together (`role TEXT NOT NULL DEFAULT 'student'`) when null must be impossible.
- **Password rules do not belong in a CHECK constraint.** The video suggests enforcing password length, digits, and special characters via CHECK. In production you must never store plaintext passwords. The DB stores a **hash** (bcrypt/argon2), so a CHECK cannot see the original password. Enforce password policy in the application before hashing.
- **Phone "digits only"** is a reasonable illustration, but real phone numbers are usually stored in E.164 format (e.g. `+919876543210`), so a strict digits-only CHECK would reject valid international numbers.

## Worked example

Alien Bank decides negative balances are never allowed.

```sql
ALTER TABLE account ADD CONSTRAINT balance_non_negative CHECK (balance >= 0);
```

Now even a rushed microservice deploy that subtracts too much gets a **constraint violation** at commit time instead of silent corruption. Application code should still validate for good UX (friendly errors), but the DB is the last line of defense.

Foreign key from `transfer.from_account_id` to `account.id` ensures transfers reference real accounts. Combined with a transaction that debits and credits atomically, you get a ledger that is harder to break accidentally.

## Trade-offs

| Choice | Upside | Downside |
|--------|--------|----------|
| FK in database | Integrity under all writers | Harder sharding, migration ordering |
| FK only in app | Flexible deploys | Drift when new writers appear |
| CASCADE delete | Simple cleanup trees | Accidental mass deletes |
| Deferrable constraints | Complex batch loads | Harder to reason about |

## In interviews / at work

Senior engineers argue for **database-enforced invariants** on money, identity, and tenancy boundaries. In interviews, mention CHECK and UNIQUE when discussing idempotency keys (`idempotency_key UNIQUE`) or "one active subscription per user."

Watch operational edges: long-running migrations on Postgres use concurrent index creation, and MySQL versions differ on instant adds. Document constraint names so on-call can read errors quickly.

## Key takeaways

- Constraints encode business rules that must hold regardless of which service writes data.
- PK, FK, UNIQUE, NOT NULL, CHECK, and DEFAULT each solve a distinct problem. DEFAULT fills omitted values but does not by itself forbid NULL.
- Prefer FK integrity for relational cores unless sharding strategy explicitly forbids it.
- Plan migrations: constraints protect data but can slow careless schema changes.