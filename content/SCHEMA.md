# Content Schema (shared contract)

Every module agent writes **only** under `content/modules/<MODULE_ID>/`.
Do not touch other modules, `src/`, `public/`, or `scripts/`.

## Folder layout

```
content/modules/M1-foundations/
  module.json
  lessons/
    L01-hello-system-design.md
    L02-...
  quizzes/
    L01.json
    L02.json
  exams/
    module.json
```

## module.json

```json
{
  "id": "M1",
  "slug": "M1-foundations",
  "title": "Foundations",
  "description": "What system design is, Alien Bank case, components, app types, requirements, estimation.",
  "order": 1,
  "examPath": "exams/module.json",
  "lessons": [
    {
      "id": "M1-L01",
      "slug": "L01-hello-system-design",
      "title": "Hello System Design",
      "order": 1,
      "clips": ["03-hello-system-design"],
      "estimatedMinutes": 15,
      "lessonPath": "lessons/L01-hello-system-design.md",
      "quizPath": "quizzes/L01.json"
    }
  ]
}
```

- `clips`: array of chapter `slug` values from `scripts/chapters.json`. Career-extra lessons use `[]`.
- Combine short related chapters into one lesson when it helps (e.g. Types of Requirement + Functional + Non-Functional).
- Introduction / Index / Thank You can be omitted or folded into the first/last lesson briefly.

## Lesson markdown

Front matter (YAML between `---`):

```yaml
---
id: M1-L01
title: Hello System Design
module: M1-foundations
clips: ["03-hello-system-design"]
---
```

Body sections (use these headings):

1. `# Title`
2. `## Learning goals`
3. `## Core concepts` (with Mermaid diagrams where useful)
4. `## Worked example` (prefer video examples like Alien Bank when relevant)
5. `## Trade-offs`
6. `## In interviews / at work`
7. `## Key takeaways`

## quizzes/LXX.json

```json
{
  "lessonId": "M1-L01",
  "title": "Hello System Design — Quiz",
  "questions": [
    {
      "id": "M1-L01-mcq-e1",
      "type": "mcq",
      "difficulty": "easy",
      "question": "What is the primary goal of system design?",
      "options": [
        { "id": "a", "text": "Write the fastest possible code" },
        { "id": "b", "text": "Define how components interact to meet requirements at scale" },
        { "id": "c", "text": "Choose a programming language" },
        { "id": "d", "text": "Optimize a single SQL query" }
      ],
      "answer": "b",
      "explanations": {
        "a": "Speed matters but is only one non-functional concern.",
        "b": "Correct — architecture for functional + non-functional needs.",
        "c": "Language choice is an implementation detail.",
        "d": "Query tuning is local optimization, not system design."
      },
      "tags": ["foundations"]
    },
    {
      "id": "M1-L01-desc-e1",
      "type": "descriptive",
      "difficulty": "easy",
      "question": "In 3–5 sentences, explain the difference between functional and non-functional requirements.",
      "modelAnswer": "Functional requirements describe what the system must do (features, workflows). Non-functional requirements describe how well it does it (latency, availability, security, cost). Both drive architecture; ignoring NFRs causes designs that work in demos but fail in production.",
      "rubric": [
        "Defines functional as what the system does",
        "Defines non-functional as quality attributes (latency, availability, etc.)",
        "Notes that both drive architecture decisions"
      ],
      "tags": ["requirements"]
    }
  ]
}
```

### Counts per lesson (required)

| Type | Easy | Medium | Hard |
|------|------|--------|------|
| MCQ | 5 | 5 | 5 |
| Descriptive | 2 | 2 | 2 |

Difficulty meaning:

- **Easy**: recall definitions and names
- **Medium**: compare options, apply to a scenario
- **Hard**: production trade-offs, failure modes, interview-style design judgment

## exams/module.json

~25 mixed MCQs + 4 descriptive/design questions across Easy/Medium/Hard.
`scope` = module id (e.g. `"M1"`).

```json
{
  "id": "M1-exam",
  "title": "Module 1 Exam — Foundations",
  "description": "Covers foundations through requirements and estimation.",
  "scope": "M1",
  "questions": []
}
```

## Final exam

Only the final-exam agent writes `content/final-exam.json` (`scope: "final"`).
~60 MCQs + 3 full system-design problems with rubrics covering requirements, estimates, HLD, deep dives, trade-offs.

## Career extras to include where listed in the plan

- M1: back-of-envelope estimation
- M2: API versioning, idempotency, pagination
- M3: indexing, choosing SQL vs NoSQL
- M4: cache invalidation and stampede
- M5: L4 vs L7
- M6: consistent hashing, PACELC
- M7: delivery guarantees, backpressure
- M8: SLI/SLO/SLA, retries and circuit breakers
- M9: streaming app + URL shortener, chat, news feed, rate limiter

## Tone

Career-focused (interviews + day-to-day engineering), not exam cramming. Prefer trade-offs and concrete examples over encyclopedic lists.
