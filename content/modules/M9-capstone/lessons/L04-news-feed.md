---
id: M9-L04
title: News Feed Design
module: M9-capstone
clips: []
---

# News Feed Design

## Learning goals

- Contrast **fan-out on write** (push) vs **fan-out on read** (pull) vs **hybrid** feeds.
- Design **ranking**, **pagination**, and **celebrity** (hot user) handling.
- Estimate storage for **post metadata** and **per-user feed caches**.

## Core concepts

A news feed shows a **chronological or ranked list of posts** from people you follow (Twitter/Facebook/Instagram home timeline).

Actors:

- **Post service**: create post, media references.
- **Graph service**: follow relationships.
- **Feed service**: merge posts into consumable timeline.
- **Ranking**: optional ML/heuristics on read path.

The hard part is **fan-out** when a user has many followers or follows many users.

## Worked example

### Requirements

**Functional**

| Feature | Notes |
|---------|--------|
| Post | Text + optional media, visibility public/followers |
| Follow | Follow/unfollow users |
| Home feed | Posts from followees, ranked or reverse-chron |
| Profile feed | Single user's posts |
| Like/comment | Engagement counts (can be async) |

**Non-functional**

| Attribute | Assumption |
|-----------|------------|
| Users | 300M MAU, 100M DAU |
| Follow graph | Avg 200 followees, max 5k (cap) |
| Posts | 500M posts/day |
| Feed read | Each DAU refreshes feed 10×/day → **~12k feed reads/s** avg |

### Estimates

| Metric | Math |
|--------|------|
| Post writes | 500M/day ≈ **6k posts/s** avg |
| Worst celebrity | 1 post × 50M followers, so **push** model impractical |
| Storage | Posts 500M × 1 KB ≈ **500 GB/day** metadata, media in object store |
| Fan-out cache | If push 100M users × 500 post ids × 8 B: hundreds of GB active |

### High-level design

```mermaid
flowchart TB
  CLIENT[Clients]
  LB[API LB]
  POST[Post service]
  GRAPH[Graph / follow service]
  FEED[Feed service]
  RANK[Ranking service]
  MQ[Event bus]
  POST_DB[(Posts DB)]
  GRAPH_DB[(Graph DB)]
  FEED_CACHE[(Feed cache Redis)]
  FANOUT[Fan-out workers]
  CLIENT --> LB
  LB --> POST
  LB --> FEED
  LB --> GRAPH
  POST --> POST_DB
  POST --> MQ
  GRAPH --> GRAPH_DB
  MQ --> FANOUT
  FANOUT --> FEED_CACHE
  FEED --> FEED_CACHE
  FEED --> POST_DB
  FEED --> RANK
```

### Deep dives

**1. Fan-out on write (push)**  
On new post, worker loads follower list, **prepends post id** to each follower's feed cache (Redis list/ZSET capped at K items). **Read:** O(K) from cache, then fetch post bodies batch from Post DB.

Works when followers are modest. **Celebrity problem:** defer high-follower accounts to **pull on read** (hybrid).

**2. Fan-out on read (pull)**  
On read, load followees list, query recent posts per followee, **merge-sort** by time. Simple writes, but expensive reads for users following thousands.

**3. Hybrid (production default)**  
Push for **normal users**, and **only store post** for celebrities. At read time, merge **cached push feed** + **pull slice** from celebrity accounts user follows.

**4. Ranking**  
Candidate generation from cached ids → score (recency, engagement, affinity) → truncate page. Precompute heavy features async.

**5. Pagination**  
Cursor based on `(score, post_id)` not offset, so it stays stable under new inserts.

**6. Hot path caching**  
Post bodies by `post_id`, and feed list ids per `user_id`.

## Trade-offs

| Model | Write cost | Read cost | Best for |
|-------|------------|-----------|----------|
| Push | High on post | Low | Many readers, modest followers |
| Pull | Low | High | Rare posts, small follow lists |
| Hybrid | Balanced | Moderate | Real social graphs with celebrities |

## In interviews / at work

Ask **read vs write QPS** and **follower distribution**. Name the **celebrity** case before interviewer does.

**Rubric:** Push/pull/hybrid explained, feed cache structure, cursor pagination, async fan-out workers, ranking optional layer.

Mistakes: push fan-out to 50M followers synchronously in request path, offset pagination, one SQL join for entire feed.

## Key takeaways

- Feeds are a **fan-out problem**, and hybrid push/pull handles celebrities.
- **Cap cached feed length**, and store post bodies separately for batch fetch.
- **Event-driven fan-out** keeps post creation fast and resilient.