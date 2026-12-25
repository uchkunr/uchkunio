---
name: write-post
description: >-
  Use this skill when writing a new blog post for uchkun.io from the author's
  brief. Guides measuring claims, drafting the Uzbek original, generating
  sketches, translating to English and Russian, verifying output, and committing.
---

# Write a Post

Posts are written together with the author: the author supplies the story and real system names, and the agent writes it up in a senior engineering voice. Every post has an Uzbek original, English and Russian translations, and only numbers that were actually measured.

## Steps

### 1. Parse the author's brief

Expect a brief shaped like:

```text
role: senior writer
title: Transactional outbox: microservicelar o'rtasida real time chat
description:
Muammo: what had to work (services, schemas, tables, broker)
Yechim: first version, how it broke, and the fix
```

Continue the author's story rather than inventing a new one:

- Keep first-person voice ("men ... qildim") and exact names for services, schemas, tables, and brokers.
- Explain what the draft leaves out or gets wrong: the underlying failure mechanism, edge cases (duplicates, ordering, outages, deploys), and honest trade-offs.
- Add real, runnable code examples in the author's stack (TypeScript, Node.js, PostgreSQL, and the named broker).
- Never invent facts about the author's system. List any assumptions clearly alongside the draft.
- Keep scope tight: one problem, one mechanism, one fix. Unreproducible claims do not go in.

### 2. Measure before writing

Never fabricate output. Reproduce claims and paste real command output:

- **PostgreSQL:** use a throwaway container and remove it afterward. Limit CPUs when relevant:
  ```bash
  docker run -d --rm --name lab --cpus=2 -e POSTGRES_PASSWORD=postgres -p 127.0.0.1:54397:5432 postgres:18 -c max_connections=250
  docker exec -i lab psql -U postgres -X -c "EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY ON) ..."
  docker stop lab
  ```
- **Concurrency:** run background `psql` sessions with `sleep` offsets and inspect `pg_stat_activity` + `pg_blocking_pids(pid)`.
- **Benchmarks:** run the load generator outside the measured container (`docker run --rm --network container:lab postgres:18 pgbench ...`), repeat until two runs stabilize, and report the stable run.
- **Node/Bun behavior:** use scratch scripts outside this repo. Prefer open-loop load (requests every N ms without waiting) to expose tail latency.
- Save measured numbers next to the draft. Every number in prose, tables, sketches, and alt text must match those measurements.

### 3. Write the Uzbek original

- **File:** `src/content/blog/<slug>.md` (lowercase English slug, hyphenated, never date-prefixed).
- **Frontmatter:**
  ```yaml
  ---
  title: "Post title"
  date: "YYYY-MM-DD"
  excerpt: "Two sentences: problem and measured result."
  tags:
    - nodejs
  ---
  ```
  - Dates must be distinct per post, chronological, and never in the future. All three languages of a post share the same date.
  - Keep `excerpt` concise where possible (Google displays ~155 to 160 chars).
- **Title:** keep the author's title with spelling normalized ("microservice'lar", "real-time"). Otherwise state subject and measured result plainly (no teasers or clickbait).
- **Voice:** clear literary Uzbek (Latin, straight apostrophes) with connected sentences ("Shu sababli", "Natijada", "Biroq"), no slang or fragments. Keep English technical terms engineers actually use (lock, pool, worker, commit).
- **Structure:** follow the reference post `src/content/blog/transactional-outbox-realtime-chat.md`:
  - Opening context without a heading (Muammo).
  - `## Birinchi versiya: ...` with runnable code and how it failed (measured).
  - `## Ikkinchi versiya: ...` and sections for each part of the fix.
  - `## Natija` with measured output.
  - `## Xulosa` with two to four concrete takeaways (never "Qoidalar").
  - Aim for ~500 to 900 words of prose and 5 to 12 code blocks.
- **Formatting:** no `#` H1 in body (start at `##`). Every fenced code block needs a language. Put raw outputs in ```` ```text ```` blocks or inline comments. Do not use em dashes (U+2014) or en dashes (U+2013).
- Be honest about limits of the benchmark (CPU limits, scaled animations, simplifications).

### 4. Add two sketches

Activate the `create-sketch` skill (`.agents/skills/create-sketch/SKILL.md`):

- One static diagram of the mechanism.
- One animated sketch of the measured result (typically `raceChart`).
- Embed each directly after the paragraph or output it illustrates:
  ```md
  ![Alt text with the finding and its numbers](/sketches/<post>/<name>.svg)
  ```

### 5. Translate

Activate the `translate-post` skill (`.agents/skills/translate-post/SKILL.md`) to create `src/content/blog/en/<slug>.md` and `src/content/blog/ru/<slug>.md` in parallel.

### 6. Verify

Run:

```bash
grep -cP '[\x{2013}\x{2014}]' src/content/blog/*.md src/content/blog/*/*.md   # every file must be 0
pnpm build
```

Then inspect in a browser (via `pnpm dev` and stop afterward with `pnpm astro dev stop`):
- All three languages render, sketches load and animate, and dark mode inverts sketches cleanly.
- Language menu switches between `O'zbekcha`, `English`, and `Русский`.
- `dist/client/og/ru/<slug>.png` renders Cyrillic cleanly (no tofu boxes).
- `dist/client/sitemap-0.xml` lists all three URLs with `x-default` and matching `<lastmod>`.
- `dist/client/rss.xml` includes the Uzbek original with no trailing slash.

### 7. Commit

Split commits cleanly using Conventional Commits:
- `content: add a post on ...` (Uzbek post + generated sketches + `scripts/sketches/build.ts`)
- `content: add English and Russian translations of ...`
- `feat:` for any site or tooling changes
