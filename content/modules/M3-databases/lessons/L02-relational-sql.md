---
id: M3-L02
title: Relational SQL
module: M3-databases
clips: ["19-relational-database-sql"]
---

# Relational SQL

## Learning goals

- Describe the **relational model**: tables, rows, columns, and relationships via keys.
- Read and reason about basic **SQL** for `SELECT`, `INSERT`, `UPDATE`, and `DELETE`.
- State what **ACID** guarantees mean for production services.
- Map common products (PostgreSQL, MySQL) to interview and workplace scenarios.

## Core concepts

A **relational database** organizes data into **tables** with a fixed schema per column type. Each **row** is a record and each **column** is an attribute. Relationships are expressed by storing keys that reference other tables (formalized in the constraints lesson).

```mermaid
erDiagram
  CUSTOMER ||--o{ ACCOUNT : holds
  CUSTOMER {
    bigint id PK
    string name
    string email
  }
  ACCOUNT {
    bigint id PK
    bigint customer_id FK
    decimal balance
  }
```

**SQL** (Structured Query Language) is the standard interface. You declare schema with DDL (`CREATE TABLE`), manipulate data with DML (`INSERT`, `UPDATE`, `DELETE`), and query with `SELECT`. Even if you use an ORM at work, interviews still expect you to reason in SQL.

Example shapes (Alien Bank):

```sql
SELECT balance FROM account WHERE id = 42;

UPDATE account SET balance = balance - 100 WHERE id = 42;
```

**ACID** properties matter when money, inventory, or seat reservations are involved:

| Property | Meaning for engineers |
|----------|------------------------|
| **Atomicity** | All statements in a transaction succeed or none do |
| **Consistency** | Constraints hold before and after (balances ≥ 0, FKs valid) |
| **Isolation** | Concurrent transactions behave predictably (levels vary) |
| **Durability** | Committed data survives crash after commit ack |

PostgreSQL and MySQL are the default OLTP choices in many companies: mature tooling, transactions, replication, and rich indexing (covered in L07). Cloud-managed offerings (RDS, Aurora, Cloud SQL) shift ops burden but not the logical model.

### From the video

- **SQL** stands for **Structured Query Language**, and SQL databases fall under the **relational** category: you model **entities** and establish **relationships** between them where needed.
- A **table is (loosely) an entity**. Building a blog? You get `users`, `posts`, `comments`. Building YouTube? Add `videos`. You first separate the entities, then connect them.
- An entity's **properties** become **columns** (attributes). The instructor's `users` table:

| id | first_name | last_name | phone |
|----|------------|-----------|-------|
| 1 | Akshay | Agarwal | 987654321 |

- One complete record (`1, Akshay, Agarwal, 987654321`) is a **row**. Fetching a row gives you all the information about that one user.
- **Naming convention:** use **plural** table names (`users`, `posts`, `comments`, `videos`) because each table holds many records. The video loosely calls this a "constraint," but it is a **convention, not a rule**: the database does not enforce it. What matters most in practice is being consistent across the schema. (Some Alien Bank snippets in this course use singular names like `account`, and both styles work if a team sticks to one.)

## Worked example

You onboard to a team with a `users` and `sessions` schema. A support ticket says "user sees wrong last-login time." You trace:

1. `SELECT * FROM users WHERE email = 'x@y.com';`
2. `SELECT * FROM sessions WHERE user_id = ? ORDER BY created_at DESC LIMIT 1;`

The bug might be application timezone handling, but SQL lets you **verify ground truth** in the database independent of the API layer. That separation is a career skill: don't debate memory when you can query the source of truth.

For a design interview, proposing SQL often means: normalized schema, explicit foreign keys, transactions for multi-row updates, and replicas for read scaling later.

## Trade-offs

| Choice | Upside | Downside |
|--------|--------|----------|
| Normalized schema | Less redundancy, easier updates | More joins at read time |
| Denormalized columns | Faster reads | Update anomalies, drift |
| Strict SQL + FKs | DB enforces correctness | Migration rigor required |
| Schema-less escape hatch | Fast iteration early | Pain when invariants matter |

## In interviews / at work

Say **why** relational fits: structured entities, joins across relationships, ACID transfers, ad-hoc reporting with SQL. Mention connection pooling (PgBouncer, RDS proxy), read replicas for reporting, and migration tools (Flyway, Liquibase, Alembic).

Avoid treating SQL as "only for small apps." Large systems still use relational cores. They shard or split read paths when single-node limits bite (later modules).

## Key takeaways

- Tables + keys model real-world entities and relationships clearly: table ≈ entity, column = attribute, row = one complete record.
- Plural table names (`users`, `posts`) are a common convention, not something the DB enforces.
- SQL is the lingua franca for querying and updating relational data.
- ACID transactions are the backbone of financial and inventory correctness.
- PostgreSQL/MySQL remain the default when structure and integrity dominate.