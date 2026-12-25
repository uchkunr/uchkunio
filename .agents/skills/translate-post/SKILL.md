---
name: translate-post
description: >-
  Use this skill when translating an uchkun.io blog post from Uzbek into
  English (src/content/blog/en/) and Russian (src/content/blog/ru/), or when
  syncing translations after editing an Uzbek post.
---

# Translate a Post

Every post originates in Uzbek at `src/content/blog/<slug>.md`. Translations live at the same filename under `src/content/blog/en/<slug>.md` and `src/content/blog/ru/<slug>.md`. Running two agents in parallel (one for EN, one for RU) works well.

## Rules

1. **Frontmatter:** translate only `title` and `excerpt`. Keep `date`, `tags`, and `cover` (if present) byte-identical.
2. **Code blocks:** keep code identical except human-language comments and human-readable output words. Preserve column alignment in ASCII tables and ```` ```text ```` outputs.
3. **Images and links:**
   - Keep image paths (`/sketches/...`, `/media/...`) unchanged.
   - Translate alt text accurately, preserving every measured number.
   - Prefix internal links to other posts with the target locale (`/en/blog/<slug>` or `/ru/blog/<slug>`).
4. **Structural parity:** keep the exact same headings, tables, lists, code blocks, and images in the same order. Do not add or drop facts, caveats, or numbers.
5. **Voice:**
   - **English:** direct, natural senior backend engineering prose.
   - **Russian:** natural senior engineering prose using established Russian terms (блокировка, пул соединений, очередь, транзакция), angle quotes («ёлочки»), and `мс` / `с` in prose.
6. **No em or en dashes:** never use U+2014 or U+2013 in either language, including Russian where standard typography would normally place a dash. Use colons, commas, parentheses, or new sentences instead.

## Verification

1. Check for forbidden dashes:
   ```bash
   grep -cP '[\x{2013}\x{2014}]' src/content/blog/<slug>.md src/content/blog/en/<slug>.md src/content/blog/ru/<slug>.md
   ```
   Every count must be `0`.
2. Run `pnpm build` and confirm:
   - `/blog/<slug>`, `/en/blog/<slug>`, and `/ru/blog/<slug>` all prerender.
   - `/og/en/<slug>.png` and `/og/ru/<slug>.png` are generated; open the Russian OG image to verify Cyrillic glyphs render cleanly with Jost.
   - `dist/client/sitemap-0.xml` pairs all three URLs with `hreflang="uz"`, `"en"`, `"ru"`, and `"x-default"`.
3. Verify the language menu switches cleanly between all three versions.
