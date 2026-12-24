---
id: M9-L01
title: System Design of Streaming Application
module: M9-capstone
clips: ["42-system-design-streaming-application"]
---

# System Design of Streaming Application

## Learning goals

- Follow the video's end-to-end design of a **video streaming** system: how a video gets from a source server to a viewer's device without buffering.
- Explain **segments**, **multiple resolutions**, and **adaptive bitrate (ABR) streaming**, the core idea the whole design is built around.
- Reproduce the instructor's **pipeline**: upload → transformation service → priority queue → resolution workers → priority queue → regional CDN → client.
- Do the **back-of-envelope math** for segment sizes and storage, and know where that math needs correcting (storage vs bandwidth).
- Extend the design the way interviewers push: live ingest, metadata, signed URLs, chat, and failure modes.

## Core concepts

The video opens with interview advice that applies to every capstone:

- **Think out loud.** Nobody expects the perfect design. Interviewers score the **trade-offs** you make and the **components** you pick.
- **Use each component for the right reason.** Knowing every component is no reason to add all of them, because **every component adds cost**. Aim for a design that is both cost-efficient and solves the problem.
- **Pin down requirements first.** "Design Netflix" is huge, so find out which feature the interviewer cares about and design feature by feature.

### What is a video?

A video is a **sequence of images (frames) plus audio**. **FPS** (frames per second) is commonly **30 or 60** (120/240 exist). 60 FPS is **smoother but larger** than 30 FPS. Size also grows with **resolution** (4K → 1080p → 720p → 480p → 240p → 144p) and with **scene complexity**: a still talking-head on a black background compresses far better than an outdoor action sequence.

### Why not just download the file?

The instructor's 1-hour, 30 FPS recording is about **2 GB**. Downloading all of it before playback:

- adds **start-up latency** (you wait for 2 GB),
- **wastes bandwidth and storage** if the viewer quits after 10 seconds.

Instead the video is cut into **segments** (small chunks), and the client **pulls segments one by one** based on network conditions. Only a little ahead of the playhead is pre-fetched. The instructor links this to the **pull** model from message queues.

> **Note on protocols (correction).** The video says "in TCP we have two protocols, RTMP and RTSP" that divide the video into segments. In practice: **RTMP** (over TCP) is today used mainly for **first-mile ingest** from a broadcaster/encoder. **RTSP** is a session-control protocol (media usually flows over RTP, often UDP) common in IP cameras. **Segment-based playback to viewers is done by HLS or MPEG-DASH over HTTP(S)**, which is what lets CDNs cache segments. The instructor's point that delivery relies on ordered, reliable TCP-style transport for segments is right, but the protocol names are not.

### Resolutions, devices, and networks

Two things change what quality a viewer should get:

| Driver | Video's examples |
|--------|------------------|
| **Network** fluctuates | Travelling, office Wi-Fi: bandwidth goes up and down during one viewing |
| **Screen size** | TV → 4K, laptop → HD or 4K, mobile / iPad → HD is enough, smartwatch → 480p is fine |

Lower resolution → smaller segment → faster to fetch. So we store **each segment at several resolutions** (a "bitrate ladder").

### Adaptive bitrate (ABR) streaming

The worked scenario from the video (desktop viewer):

1. Network at **300 Mbps** → serve **4K** segments 1-2.
2. Network drops to **10 Mbps** → already-buffered 4K segments still play from local cache, and next segments are fetched at **480p**.
3. Network recovers to ~150-300 Mbps → switch up to **1080p**.
4. Drops to **50 Mbps** → **720p**.
5. Back to **300 Mbps** → last segment in **4K** again.

The rule the instructor states:

- **Throughput > bitrate of the downloaded segment** → switch **up** a quality.
- **Throughput < bitrate of the downloaded segment** → switch **down**.

This is what the **"Auto"** option in a YouTube-style quality menu does. Picking 720p/480p manually pins one rung.

> Real players refine this with a **safety margin** (only step up if throughput comfortably exceeds the *next* rung's bitrate) and **buffer level** (buffer-based ABR such as BOLA), to avoid oscillating between rungs.

## Worked example

### Requirements (as scoped in the video)

**Functional**

| In scope | Out of scope (explicitly) |
|----------|---------------------------|
| Take an uploaded source video and get it to the viewer's device as a smooth stream | User login / accounts |
| Serve multiple resolutions, switch quality automatically or manually | Reviews and ratings |
| Serve viewers in different regions (India, US, others) | Every other product feature |

**Non-functional (implied by the video's reasoning)**

| Attribute | Why it matters in the video |
|-----------|-----------------------------|
| **Low start-up latency, no buffering** | The reason for segments and ABR, because buffering makes viewers leave |
| **Bandwidth efficiency** | Don't download what won't be watched |
| **Device/network adaptivity** | 4K for TV, 480p for a watch, downshift on bad networks |
| **Scalability** | 100 viewers → 100,000 viewers |
| **Cost efficiency** | Every added component costs money |

The video mentions YouTube, Hotstar, Netflix, Prime, and also Zoom / Google Meet as "streaming" apps (live calls), but the design itself is the **upload-then-stream (VOD-style)** pipeline.

### Estimates (instructor's numbers)

**Per-second size of an ordinary recording:** 2 GB / 3,600 s ≈ **0.57 MB per 1-second segment** (≈ 4.6 Mbps). The same hour in 4K can be 4 GB, 8 GB with multi-cam, and up to **16 GB** for action footage, ≈ **4 MB per second**, which buffers on a weak network.

**Sizing example: a 20-minute, 4K, 60 FPS source of 50 GB** (e.g. a sports match):

- 20 min × 60 = **1,200 s** → with 1-second segments, **1,200 segments**.

| Rendition | Total size | Per segment (÷ 1,200) |
|-----------|-----------:|----------------------:|
| 4K | 50 GB | ≈ 41.7 MB |
| 1080p | 20 GB | ≈ 16.7 MB |
| 720p | 10 GB | ≈ 8.3 MB |
| 480p | 5 GB | ≈ 4.17 MB |
| 240p | 2.5 GB | ≈ 2.08 MB |
| **All renditions** | **87.5 GB** | **≈ 72.9 MB** (video rounds to ~72.65 MB) |

The instructor concludes one segment is "~72 MB, too huge, maybe divide into more segments", and that **87.5 GB on a single server** is fine for **100 users**, while **100,000 users** need more servers, queues, and caching.

> **Corrections to carry into an interview:**
> - **72.9 MB is storage per segment across *all* renditions.** A viewer downloads **one** rendition per segment, so a 240p viewer fetches ~2 MB and a 1080p viewer ~17 MB, not 72 MB.
> - **Storage does not grow with viewers, but bandwidth does.** 87.5 GB is stored once whether 100 or 100,000 people watch. What scales is **egress**: 100 viewers × ~5 Mbps ≈ 0.5 Gbps (one server can cope), but 100,000 × ~5 Mbps ≈ **500 Gbps**. That is why a **CDN** is required, not just "more servers".
> - **50 GB for 20 minutes is ~333 Mbps: a mezzanine/source bitrate, not a delivery bitrate.** Delivery encodes (H.264/H.265/AV1) are far smaller: 4K is typically ~15-25 Mbps. Real segment lengths are **2-6 s**, and the video uses 1 s only to keep the math easy.

### High-level design (the video's architecture)

```mermaid
flowchart LR
  SRC["Source / upload server"]
  RAW[("Raw video store - video calls it CDN")]
  TRANS["Transformation service - cuts video into segments"]
  PQ1[["Priority queue 1"]]
  W1["Worker 1 - 1080p HD"]
  W2["Worker 2 - 720p"]
  W3["Worker 3 - 480p"]
  W4["Worker N - 240p / 144p"]
  PQ2[["Priority queue 2 - encoded segments"]]
  subgraph CDN ["Distributed CDN"]
    IN["India edge"]
    US["US edge"]
    OT["Other regions"]
  end
  CLIENT["Client player - ABR + browser cache"]

  SRC --> RAW --> TRANS --> PQ1
  PQ1 --> W1
  PQ1 --> W2
  PQ1 --> W3
  PQ1 --> W4
  W1 --> PQ2
  W2 --> PQ2
  W3 --> PQ2
  W4 --> PQ2
  PQ2 --> IN
  PQ2 --> US
  PQ2 --> OT
  IN --> CLIENT
  US --> CLIENT
  OT --> CLIENT
```

**Data flow, step by step (as drawn in the video):**

1. **Upload.** The original video is uploaded from a server into storage. The instructor labels this store "CDN". In production this is **object storage** (e.g. S3/GCS) acting as the **origin**, and the CDN is the distribution/cache layer in front of it.
2. **Transformation service.** Reads the source and **splits it into segments**.
3. **Priority queue 1.** Segments are enqueued for encoding. The instructor deliberately leaves "why a priority queue?" as an exercise. Good answers: encode **popular / premium / time-sensitive (e.g. a live match)** content first, and encode **low rungs first** so the video becomes playable quickly while 4K finishes later.
4. **Workers.** Independent services that each **downgrade** segments to one resolution (worker 1 → HD, worker 2 → 720p, ...). Queues decouple them, so each pool scales independently and a slow 4K encode does not block 240p.
5. **Priority queue 2.** Collects the encoded segments (results) per resolution.
6. **Distributed CDN.** Segments are pushed to regional servers: a viewer in India reads from the India edge, a US viewer from the US edge.
7. **Client.** The player pulls segments with ABR. **Caching** (not drawn in the video's diagram but called out): at the **CDN level** and at the **browser level**, holding upcoming segments so playback doesn't stall.

**Databases.** The video does not choose a database because it focuses on the media path. A standard extension: a **metadata DB** (SQL is fine) holding `video_id`, title, duration, renditions, and the **manifest URL**. Video bytes stay in **object storage**, never in DB rows.

### Deep dives (beyond the video: what interviewers often push next)

**1. Manifests.** With HLS/DASH, the encode step also writes a **master playlist** listing each rendition and a per-rendition playlist of segment URLs. The player fetches the manifest first, then segments from the CDN. Application servers never proxy video bytes.

**2. Live streaming.** The video's pipeline is upload-first. For live, a broadcaster pushes over **RTMP / SRT / WebRTC** to an **ingest** tier authenticated by a **stream key**. Ingest nodes hold session state, so routing is **sticky**. Transcoders produce the ladder in real time and a packager writes short segments to origin. HLS/DASH live is typically **several seconds to tens of seconds** behind real time. **WebRTC** gives sub-second latency for small interactive calls (the Zoom/Meet case the video mentions) but is costly to fan out to millions.

**3. Security.** **Signed, expiring segment URLs** prevent hotlinking and unauthorized playback. Use DRM for premium catalogs.

**4. Engagement (live chat, viewer counts).** Not in the video. If asked: WebSocket gateways + **pub/sub per room** so each message is published once and each gateway pushes only to its local sockets. Add rate-limit/slow-mode, and aggregate viewer counts in Redis.

**5. Failure modes.** Encoder backlog → the priority queues absorb bursts, so **drop or delay the top rungs** first. Origin overload on a viral video → better CDN cache hit ratio, origin shielding, multi-region origin. Under extreme load, degrade **chat and non-critical APIs before playback**.

## Trade-offs

| Choice | Pros | Cons |
|--------|------|------|
| Download whole file | Simple | Start-up latency, wasted bandwidth/storage (video's rejected option) |
| Segmented + ABR | Fast start, adapts to network/device | Must store many renditions (87.5 GB vs 50 GB in the example) |
| Shorter segments | Faster quality switching, less wasted prefetch | More requests and manifest overhead |
| More rungs in the ladder | Smoother adaptation across devices | More transcode compute and storage |
| Queues between stages | Decoupled, independently scalable workers that absorb bursts | Extra components = extra cost and latency (the video's cost warning) |
| Priority queue vs FIFO | Popular/urgent content and low rungs ready first | Low-priority jobs can starve without aging |
| CDN regional edges | Low latency, offloads origin egress | CDN egress cost, and cold long-tail content misses |
| HLS/DASH vs WebRTC | HLS/DASH scales via CDN to millions | Seconds of latency, while WebRTC is sub-second but hard to fan out |

For an interview v1: **object-storage origin → queue-driven transcode workers → HLS/DASH segments → CDN → ABR player**, with metadata in SQL + cache.

## In interviews / at work

Follow the instructor's flow: **clarify scope** (he explicitly drops login, reviews, ratings) → **explain the core problem** (big files, fluctuating networks, many devices) → **choose components with reasons** → **do the math** → **discuss scaling from 100 to 100,000 users**. He also stresses there is no single right diagram, so practice and compare other designs.

For larger scopes, organise the design into **three planes**: **control** (auth, metadata, catalog APIs), **media** (upload/ingest → transcode → package → origin → CDN → player), and **engagement** (chat, reactions, viewer counts).

**Rubric points interviewers score:**

- Segments + multi-resolution ladder + ABR explained, with the up/down switching rule.
- Pipeline with **asynchronous, queue-driven workers** for transcoding.
- Video bytes served from **CDN**, not application servers.
- Numbers: storage per rendition **and** egress bandwidth at peak viewers.
- Caching at CDN and client, and what degrades first under load.

Common mistakes: downloading whole files, routing video through API servers, confusing storage with bandwidth when scaling viewers, naming RTMP as the viewer-playback protocol, and adding components "because you know them" without a reason.

## Key takeaways

- A video is frames + audio. **Segments** let the client pull only what it needs, cutting latency and waste.
- Store each segment at **several resolutions** and let **ABR** pick per segment: throughput above segment bitrate → step up, below → step down.
- Instructor's pipeline: **upload → transformation (segmenting) → priority queue → per-resolution workers → priority queue → regional CDN → client**, with caching at CDN and browser.
- Storage is paid once per rendition (50 GB source → 87.5 GB ladder), but **egress grows with viewers** and is why CDNs exist.
- Every component should earn its place, because cost matters as much as capability.
