# e2h · everything2html

**English** · [中文](README.zh.md) · [English + 中文](README.zh-en.md)

e2h takes articles worth reading closely, adds the background a reader needs, and turns each one into an interactive HTML page. The pages are published with GitHub Pages: https://jy1148.github.io/e2h-everything2html/

Every page comes in three languages: English, Chinese, and English + Chinese. To switch, use the switch on the page or add `?lang=en`, `?lang=zh` or `?lang=bi` to the URL. The site remembers your choice.

## Structure

```
index.html                  home page: articles grouped by topic (TOPICS in articles.js)
articles.js                 article list (order, bilingual title and note, path)
concepts.js                 concepts shared across articles, with how each article treats them
articles/<id>/index.html    one folder per article
lib/e2h-layers.js           shared layer: term cards, chart cards, folds, Skim / Expand all, floating Home + Language buttons, animated diagrams (E2H.chain, E2H.anim)
lib/d3-*.min.js             D3 and d3-sankey, vendored
templates/article.html      starting point for a new article
tools/check.py              checks to run before every push
.claude/settings.json       hooks that run those checks for Claude Code sessions
tools/shots.py              screenshots for reviewing a page by eye
.claude/skills/e2h-add-article/SKILL.md   how an agent adds an article (start here)
AGENTS.md                   pointer to the skill for any coding agent
```

To link straight to an article, use `https://jy1148.github.io/e2h-everything2html/?lang=en#<id>`. To jump to a term inside it, add the term's anchor: `#<id>/<anchor>`.

## Adding an article

The full process is in [the skill](.claude/skills/e2h-add-article/SKILL.md). In short:

1. **Digest:**
   - Read the whole source.
   - Write its argument as one sentence.
   - Break it into content units, each tagged with an information type (time, flow, part-whole, comparison, structure, decision, and so on).
   - Look up the background the reader is missing.
2. **Connect:**
   - Register shared concepts in `concepts.js`.
   - In `say`, write only what each article actually says. Mark inferred links `infer: true`.
   - Before a link goes live, have an agent that didn't write it check it against both originals.
3. **Present:**
   - Choose a chart for each information type (Gantt, Sankey, stacked bars, slope, matrix, flowchart…).
   - Lead each section with its insight.
   - Use three levels of information.
   - Lay the page out for phones as well as desktop.
4. **Ship:**
   - Copy `templates/article.html` and register the article in `articles.js`.
   - Run `python3 tools/check.py --browser`, look at the page with `python3 tools/shots.py <id>`, then push.
   - In Claude Code the checks also run by themselves (`.claude/hooks/e2h_guard.py`): when a session tries to stop with site files changed, the static check runs; before `git push`, the browser check runs; a failure exits 2 and sends Claude back to fix it. Force pushes are refused.

## Three levels of information

- **Level 1 (visible):** each section has a heading that states a finding, three or four sentences, and one main chart. Reading only level 1 should give you the whole argument.
- **Level 2 (hover or tap):** term cards, chart details, supporting arguments, background, and simulators. On desktop, a card appears on hover and stays when clicked. On phones, it opens as a sheet from the bottom.
- **Level 3 (links inside cards):** external sources, plus in-page links (`#id`) that open the matching fold and scroll to it.

The page's Skim / Expand all switch opens every fold and lists each section's term cards inline.

## Bilingual conventions

- **Static text:** write a pair, `<span lang="en">…</span><span lang="zh">…</span>`, inside each heading or paragraph. CSS shows the right one for the current language; in English + Chinese mode, the Chinese appears under the English.
- **Script text:** use the helpers `LK(en, zh)` for stored data, `L` or `T` for short labels and chart text, and `LB` or `TB` for HTML in cards.
- **Logic keys:** keep these in English and separate from the labels. Never branch on display text.
- **Anchors:** concepts use `data-a`, not `id`, because every term appears twice.
- **Wording:** both languages are commentary in our own words, not translations of the original.

## Cross-article concepts

`concepts.js` lists concepts that appear in more than one article. For each one it records how the articles relate and how each article treats it.
- A `↔` after a term means it links to another article. The card's "In the other article" block jumps there.
- Links that are our inference are labelled as such on the card.
- The header comment in `concepts.js` logs each independent check.
