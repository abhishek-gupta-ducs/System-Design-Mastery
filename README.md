# System Design Mastery (interactive course)

Career-focused local course built from a ~5h system design video: **9 modules**, **47 lessons**, lesson quizzes (Easy / Medium / Hard), module exams, and a final exam. Progress stays in the browser (`localStorage`).

**Live site:** https://abhishek-gupta-ducs.github.io/System-Design-Mastery/

## Disclaimer

The video lessons are sections of [Telusko's free System Design course on YouTube](https://www.youtube.com/watch?v=Vnm-ycSfJx4). All rights to the videos belong to Telusko; please support the original channel.

This project is a personal study aid made only for educational purposes. It is not monetized and nothing in it is sold. The notes, quizzes and exams are my own study material built around the videos. If you are the rights holder and want anything removed, please [open an issue](https://github.com/abhishek-gupta-ducs/System-Design-Mastery/issues) and it will be taken down promptly.

## Hosting

- The site is built and published to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`.
- Lessons play the original YouTube video through the embedded YouTube player, limited to each lesson's section (`scripts/youtube-clips.json`, `src/lib/youtube.ts`).
- YouTube's own controls are hidden; the app draws its own control bar so viewers can only move within the lesson's section.

## Quick start

```bash
git clone https://github.com/abhishek-gupta-ducs/System-Design-Mastery.git
cd System-Design-Mastery
npm install
npm run dev
```

Open **http://sysdesign.localhost:5173/** (the port is fixed; `*.localhost` resolves to this machine without any `/etc/hosts` entry). Prefer **Node.js 20+**.

Shortcut: run `sdcourse` in any terminal. It starts the dev server if needed and opens the app.

| Command | Purpose |
|---------|---------|
| `npm run dev` | Dev server |
| `npm run build` | Production build → `dist/` |
| `npm run preview` | Serve `dist/` |

## Course map

| Module | Focus | Lessons |
|--------|--------|---------|
| M1 Foundations | System design intro, Alien Bank, components, app types, FR/NFR, estimation | 6 |
| M2 Networking & APIs | DNS, API types, REST request/response, versioning/idempotency/pagination | 7 |
| M3 Databases | SQL, constraints, joins, NoSQL families, indexing & SQL vs NoSQL | 7 |
| M4 Caching | Cache basics, strategies, eviction, invalidation & stampede | 4 |
| M5 Load Balancing | LB, algorithms, health checks, L4 vs L7 | 4 |
| M6 Distributed Data | Replication, partitioning, CAP, consistent hashing & PACELC | 6 |
| M7 Async Communication | Queues, pub/sub, delivery guarantees & backpressure | 3 |
| M8 Reliability & Observability | Faults, monitoring, SLI/SLO/SLA, retries & circuit breakers | 5 |
| M9 Capstone | Streaming design + URL shortener, chat, news feed, rate limiter | 5 |

**Assessments**

- Per lesson: 15 MCQs (5 easy / 5 medium / 5 hard) + 6 descriptive (2 each difficulty)
- Per module: ~25 MCQs + 4 descriptive/design questions
- Final exam: 60 MCQs + 3 full system-design problems with rubrics

## How to learn

1. Open a lesson → watch the **lesson video** → read notes (trade-offs + interview tips).
2. Sign in with Google and take the lesson quiz: multiple choice first, then descriptive answers, which are checked by AI (Gemini) against each question's rubric. The result page shows your marks, AI feedback and the model answers.
3. Take the module exam once the module's lessons are complete.
4. Take the **final exam** after all modules.

## Content layout

- `content/modules/<slug>/` — `module.json`, `lessons/*.md`, `quizzes/*.json`, `exams/module.json`
- `content/final-exam.json` — course final
- `content/SCHEMA.md` — content contract for contributors
- `source/chapters/<chapter-slug>.{md,json}` — transcripts of each lesson's section of the video (generated with Whisper)
- `scripts/chapters.json` — chapter timestamps + module mapping
- `scripts/youtube-clips.json` — where each lesson's section starts and ends in the YouTube video

## Progress storage

Key: `system-design-mastery-progress` in `localStorage` (shape: `CourseProgress` in `src/types.ts`). Clear it in DevTools if you want a fresh start.
