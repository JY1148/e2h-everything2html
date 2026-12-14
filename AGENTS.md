# Agent instructions

This repo is **e2h · everything2html**: a GitHub Pages site of interactive, bilingual close-reading pages.

To add or change an article, follow the skill at [`.claude/skills/e2h-add-article/SKILL.md`](.claude/skills/e2h-add-article/SKILL.md). It covers:
- how to digest a source and find the knowledge in it
- how to connect it to the other articles
- how to pick charts and structure the page
- the bilingual conventions
- the checks to run before pushing

Hard rules:
- Every page ships in `en`, `zh` and `bi` from one file. Run `python3 tools/check.py --browser` before every push.
- Only attribute to an author what their source actually says. Label every chart's numbers as illustrative or sourced.
- Cross-article links in `concepts.js` need an independent check before they go live.
