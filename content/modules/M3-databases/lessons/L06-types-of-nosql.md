---
id: M3-L06
title: Types of NoSQL
module: M3-databases
clips: ["23-types-of-nosql-databases"]
---

# Types of NoSQL

## Learning goals

- Compare **document**, **key-value**, **column-family**, and **graph** databases.
- Match each type to representative products and realistic workloads.
- Describe partition keys and data locality at a high level.
- Spot misfit choices in interview scenarios (graph for simple KV, etc.).

## Core concepts

```mermaid
mindmap
  root((NoSQL families))
    Document
      Nested JSON
      Flexible schema
    Key-Value
      Constant-time lookup by key
      TTL common
    Column-family
      Wide rows
      Partition by key
    Graph
      Nodes and edges
      Traversal queries
```

### Document databases

Store records as **documents** (often JSON/BSON), usually with an `_id`. Good for content catalogs, user settings, catalogs with nested attributes.

- **Examples:** MongoDB, Couchbase
- **Strengths:** Nested structures without many joins, horizontal scaling, flexible schema evolution
- **Watch-outs:** Multi-document ACID varies by product/version, duplicate data across documents, design queries around indexes

### Key-value stores

Simple **get/put/delete** by key. Values are opaque blobs. Extreme speed when access is always by key.

- **Examples:** Redis, DynamoDB (KV/item model), etcd
- **Strengths:** Caching, sessions, feature flags, distributed locks (with care), counters
- **Watch-outs:** No ad-hoc joins, and secondary access patterns need deliberate key design or GSIs

### Column-family (wide-column)

Rows addressed by **partition key** + **clustering columns**, optimized for huge write throughput and range scans within a partition.

- **Examples:** Apache Cassandra, HBase, ScyllaDB
- **Strengths:** Time-series, metrics, messaging metadata, write-heavy feeds partitioned by user or device
- **Watch-outs:** Query model is partition-first, so design around "how do I read this?" upfront

### Graph databases

**Nodes** and **edges** with properties, and queries traverse relationships.

- **Examples:** Neo4j, Amazon Neptune
- **Strengths:** Fraud rings, social graphs, permission hierarchies, recommendations where hops matter
- **Watch-outs:** Not a default OLTP store, operational niche, wrong for bulk tabular reporting

| Family | Natural query | Poor fit |
|--------|---------------|----------|
| Document | Fetch entity by id + filter fields | Heavy cross-entity reporting |
| KV | Point read/write by key | Complex relational reports |
| Column | High-volume writes per partition key | Arbitrary cross-partition joins |
| Graph | Shortest path, N-hop neighbors | Simple CRUD on flat tables |

### From the video

The instructor repeats the "**Java vs no-Java**" analogy: SQL means tables and relationships, while NoSQL covers many different storage models. The four covered:

**1. Key-value.** The model you already use in caches, cookies, and local storage. The only rule: **keys must be unique**. Values can be anything: string, number, JSON, blob, byte array, arrays of objects, nested objects. Example: key `post1` → `{ postId, content, comments: [{ commentId, content }, ...] }`, all without relationships.

**2. Column (columnar) DB.** Example: `students(id, name, marks)` with rows `1 Akshay 90`, `2 Gaurav 95`. To compute the class **average marks**, a row-oriented store reads each row "left to right," including `name` (imagine 17 columns). A **columnar** store keeps each column together, so it reads only `marks` and aggregates. Values are stitched back to rows by a common id. Examples given: **Google BigQuery, Amazon Redshift, Snowflake**. Great for **analysis/reads**. The video adds that writes are slower because each record is written column by column.

**3. Graph DB.** Like a detective's wall of photos joined by thread: **nodes** are entities, **edges** are relationships, and **both can carry properties**. `Student -enrolled {year, marks, passing_year}→ Course` and `Student -studies_in→ College -provides→ Course`. Query languages: **Gremlin, SPARQL, Cypher**. Used to find patterns, e.g. analyzing customer behavior.

**4. Document DB** (the most popular). Stores JSON documents of any length with no fixed schema. Examples: **MongoDB, CouchDB**. Use cases from the video: **logging** (error/warning logs with varying structure), **user profiles** (some users fill in every field, others few), and **mixed content** (Instagram/Facebook posts that are images, videos, or text, kept in one collection with different attributes instead of separate tables).

```mermaid
flowchart LR
  S[Student node<br/>name, id] -->|enrolled: year, marks| C[Course node<br/>title]
  S -->|studies_in| U[College node]
  U -->|provides| C
```

**Corrections and nuance:**

- **Columnar warehouses ≠ wide-column NoSQL.** BigQuery, Redshift, and Snowflake are **columnar analytical (OLAP) databases queried with SQL**. They are not usually classed as NoSQL. The NoSQL "column-family" / **wide-column** stores in the section above (Cassandra, HBase, ScyllaDB) are a different design: data is grouped by partition key, and they are **optimized for very high write throughput** (log-structured, append-friendly storage). So the video's "column DBs are slow to write" applies to columnar warehouses (which prefer batch loads over single-row inserts), not to Cassandra.
- **Key-value values are usually opaque.** The video's `post1` example with nested comments is really a document-shaped value. A pure KV store can hold it but can only fetch it by key, so it cannot query inside it. That is the line between key-value and document databases.
- **Graph DBs are not "slow" in general.** The video calls them complex and a bit slow. They are slow for bulk scans and aggregations, but **multi-hop traversals** (friends-of-friends, fraud rings) are exactly where they beat SQL joins. (In the recording, "GraphQL" is said where "graph DB" is meant. GraphQL is an API query language, unrelated to graph databases.)
- **"Any NoSQL DB can be used for any analysis" / "retrieval will be faster"**: overgeneralized. Each family is fast for its own access pattern, and ad-hoc analytics usually belong in a warehouse.

## Worked example

Design storage for a ride-hailing app (interview sketch):

- **Trips and payments** → PostgreSQL (transactions, constraints)
- **Driver location last-known** → Redis KV with TTL
- **User trip history by month** → DynamoDB/Cassandra with partition key `user_id`, sort key `started_at`
- **Fraud "same device, many accounts"** → Graph or batch analytics, not the live trip path

Each choice ties to **access pattern**, not hype.

## Trade-offs

| Choice | Upside | Downside |
|--------|--------|----------|
| Mongo for everything | Fast feature start | Reporting and multi-entity integrity strain |
| Redis as system of record | Speed | Durability/TTL pitfalls |
| Cassandra for low write rate | - | Operational cost unjustified |
| Graph for 2-table FK | Expressive model | Complexity without benefit |

## In interviews / at work

Name **two** store types in a large design: core SQL + one specialized store is credible. Explain **data flow** between them (CDC, outbox, batch ETL). Engineers maintain sync jobs, so mention idempotent consumers and monitoring lag.

## Key takeaways

- Pick the NoSQL **family** from access patterns, not brand familiarity.
- Partition keys and document shapes are design tasks, not afterthoughts.
- Graph and column stores shine in narrow domains, and KV wins on pure speed by key.
- Don't confuse columnar analytics warehouses (BigQuery, Redshift, Snowflake: read-optimized, SQL) with wide-column NoSQL (Cassandra, HBase: write-optimized, partition-first).
- In graph DBs, edges carry properties too (e.g. `enrolled {year, marks}`).
- Most real systems still anchor money and identity in relational SQL.