---
name: e2h-add-article
description: Add a new interactive close-reading page to the e2h-everything2html site, or update an existing one. Use when asked to turn an article, essay, paper, talk or post into an e2h page, or to change an e2h page, the hub, articles.js or concepts.js.
---

# Adding an article to e2h

e2h turns one article worth reading closely into one interactive, bilingual HTML page. A reader should come away understanding the argument better than they would from the original. They should also see where it connects to other articles on the site.

The work has four stages, in this order. Don't open the template until stages 1 and 2 are done. A polished page with thin content is the most common failure.

1. **Digest**: read the source and find the knowledge in it.
2. **Connect**: link it to what is already on the site.
3. **Present**: pick a form for each piece of knowledge and build the page.
4. **Ship**: register it, check it, get it verified, push.

Files you will touch:

```
articles/<id>/index.html   the page (start from templates/article.html)
articles.js                register the page (bilingual title and note)
concepts.js                cross-article links, if any
tools/check.py             run before every push
tools/shots.py             section screenshots for the visual check
```

Shared code you use but normally don't change: `lib/e2h-layers.js` (layers, cards, modes, language switch), `lib/d3-*.min.js`, `index.html` (the hub).

---

## Stage 1 · Digest: find the knowledge

### 1.1 Read the whole source
- Fetch the original and read all of it, not a summary.
- If it can't be fetched, say so. Don't reconstruct it from memory or from secondary coverage.
- Note the author, their role, the date and the canonical URL.

### 1.1a Sources that are videos or podcasts
A YouTube video or video podcast counts as a source only once you have its **full transcript**. A summary, the chapter list or press coverage is not enough.

How to get the transcript:
- **LongCut** (longcut.ai) is the quickest route. Paste the YouTube URL and wait for the analyze page to load; the full caption transcript then sits in its Transcript tab. Its highlight reels and Chat are handy for orientation, but don't build the page from them.
- **Reading it out of the browser** (Claude in Chrome):
  - `get_page_text` stops at about 50,000 characters, and a 90-minute talk runs to about 100,000.
  - `javascript_tool` return values are cut off at about 1,000 characters, and `read_page` cuts each node to about 100.
  - What works:
    1. Run `window.__t = document.querySelector('main').innerText` and note the length.
    2. Read the first half with `get_page_text`.
    3. Replace the body with the rest: `document.body.innerHTML='<main><article></article></main>'; document.querySelector('article').innerText = window.__t.slice(N)`.
    4. Call `get_page_text` again.
    5. Reload the page afterwards.
- Also note the episode page (the canonical URL) and the chapter timestamps. On the page they become an "episode at a glance" fold, and card links jump into the video with `&t=<seconds>s`. An `AT(seconds, LK(…))` helper builds these links.

Conversations with more than one speaker need extra care:
- Captions mark a speaker change with `>>` but don't say who is speaking. Work out the speaker from context. If you can't, write "in the conversation", not a name.
- Keep the host's framing apart from the guests' claims. For example, "Senra relays Andreessen's point…" is the host passing on someone else's view.
- A guest's anecdote about someone else is that guest's account. Write "as DHH tells it, Tobi answered…", not "Tobi said…".
- Speakers quote numbers from memory. Look up the current figure and show both: what they said, and what the source says, with a link. Do this in the chart note or a term card, without scolding the speaker.

### 1.2 Write the argument in one sentence
This sentence becomes the page's `<h1>`. It must be a claim someone could disagree with, not a topic.
- Bad: "Always-on agents."
- Good: "'Always-on' agents spend most of their time asleep."

If you can't write it, you haven't understood the piece yet; read it again.

### 1.3 Break the source into content units
List every claim, mechanism, number, example and recommendation in a scratch file. For each unit record:
- **What it says**, in your own words, with the paragraph it comes from.
- **Information type** (this drives the chart choice in Stage 3):
  - time / sequence
  - flow / conversion
  - part of a whole
  - comparison across scenarios
  - before / after
  - maturity / categorisation
  - structure / components
  - decision / branching
  - mechanism you can play with
  - definition / background
- **Whether the source states it or you infer it.** Only what the source states can be attributed to the author.

### 1.4 Find what the reader is missing
For each term or reference the author assumes the reader knows (a protocol, a pattern, a product, a prior event), write two to four sentences of background. This becomes a level-2 term card.

- **Look up anything about the current world** (who runs what, versions, prices, figures, dates) with a search, even when you think you know it.
- Prefer primary sources: official docs, the paper itself, the company's own post.
- **Label every number.** Each figure is either *data* (from a named source, with a link) or *illustrative* (made up to show a mechanism). Write which in the chart's note line. Never pass off illustrative values as data.

### 1.5 Pick the 4–7 insights the page will be built on
- From the units, choose the ones that carry the argument. Each becomes a section.
- Order them by the argument's logic, not by the source's paragraph order.
- The first section should be the most surprising true thing in the piece.

---

## Stage 2 · Connect: link it to the site

Read `concepts.js` and skim the other articles' term cards. For each concept in the new article that another article also covers, decide whether they are genuinely about the same thing.

Kinds of relation (use one as `rel`):
- the same phenomenon, two angles
- problem and approach
- general and specific
- the same mechanism at different layers

Rules:
- `say` for each article contains **only what that article actually says**. Don't put one author's words into another's mouth.
- If the originals don't connect the two and the link is your inference, set `infer: true`. The card will show it as an inference.
- A shared word is not a shared concept. "Prompt injection" as a threat in one piece and as a screening step in another may not be the same topic. When in doubt, leave the link out.
- Mark both terms with matching `data-a` anchors: `<span class="t" data-k="key" data-a="x-key">`. Put `data-a` on the term in **both** language spans.
  - Use a per-article prefix: `a-` and `b-` are taken; pick the next letter.

```js
{
  id: "human-approval",
  name: { en: "Human approval", zh: "人工审批" },
  rel:  { en: "Problem and approach", zh: "一边提出问题，一边给出做法" },
  // infer: true,   // only if the originals don't connect them
  in: [
    { a: "article-one", anchor: "a-consent", k: "consent", say: { en: "…", zh: "…" } },
    { a: "article-two", anchor: "b-defer",   k: "defer",   say: { en: "…", zh: "…" } }
  ]
}
```

**Independent verification is required.** Before a new link goes live, give it to an agent that did not write it, along with both originals. Ask it to check every `say` against the source text, sentence by sentence, and to rule each link keep / rewrite / drop. Apply its ruling. Add a dated line to the header comment of `concepts.js` recording the check.

---

## Stage 3 · Present: form follows the information

### 3.1 Choose a form for each insight
Use the information type from 1.3. One main chart per section.

| Information type | Form | Example on the site |
|---|---|---|
| Time, sequence, who is busy when | Gantt or swimlane | an agent's day: sleeping vs running |
| Flow, conversion, where things end up | Sankey | events → inbox → runs → outcomes |
| Part of a whole, ≤5 parts | Donut or one stacked bar | — |
| Same parts across scenarios | Stacked horizontal bars | context window under three strategies |
| Before / after, A vs B on one measure | Slope chart | cost per task, old vs new model |
| Maturity, categorisation, many items × few levels | Matrix / heat grid | 12 sub-problems × how solved |
| Structure, components and how they fit | Architecture map with switchable lenses | where each problem sits in the stack |
| Decision, branching | Flowchart with the chosen path highlighted | permission check: allow / block / defer |
| Who does what | Responsibility table | build yourself vs managed service |
| Mechanism with cause and effect | Simulator (folded, level 2) that feeds a chart | inbox simulator drawing its own swimlane and Sankey |
| Definition, background | Term card (level 2) | — |

Don't use a chart when a sentence will do. Don't use a pie for more than five parts, or for comparisons across scenarios. If a simulator exists, wire it to a chart so the reader sees their own data ("Your simulation" toggle).

More forms that worked for talks and opinion pieces (`articles/dhh-tobi-ai-optimism`):

| Information type | Form |
|---|---|
| Eras or phases across parallel tracks | Lane timeline: one lane per track, colour = phase; a dashed box for "not decided yet"; a "now" line |
| Two ways of doing the same thing | Two-row flowchart with a toggle; the chosen row lit, the other dimmed. Narrow: only the chosen row, drawn vertically |
| Values spanning orders of magnitude, from mixed sources | Log-scale dot plot. Encode source type in the dot: filled = data, teal = "a speaker says", dashed hollow = hypothetical. Add a legend |
| An argument's structure (who pushes what, from where) | Box-and-arrow diagram with **lens buttons** that swap the labels, e.g. historical case vs the author's reading of today |
| A "then vs now" analogy | Comparison table; on mobile each cell gets its column header as a label |
| A claimed collapse or jump | Slope chart with two real examples, plus a note line saying the speaker's round number is their own recollection |

For opinion pieces, a diagram of the argument is a fine chart. Its note line should say "a diagram of the argument, not data", and should say whose interpretation it is.

### 3.2 Structure: insight first
- Each section's `<h2>` is a finding ("The longer the task, the more the newer model saves"), not a label ("Cost").
- Under it: three or four sentences, then the chart, then a note line (illustrative or data + source).
- Reading only the `<h1>` and the `<h2>`s should give the whole argument.

### 3.3 Three levels of information
- **Level 1, visible**: headings, the short paragraphs, the main charts.
- **Level 2, on hover or tap**:
  - Term cards: `<span class="t" data-k="key">`.
  - Chart details: `E2H.bind(selection, d => html, {links})`.
  - Folds: `<details class="fold" id="…">`, used for supporting detail, lists of practices, and simulators.
  - Density: about 3–6 term cards per section. Don't card everything.
- **Level 3, links inside level 2**: external sources (original, docs, papers) and in-page links to deeper content (`'#fold-id'`; this opens the fold and scrolls to it). Every card should have at least one link. The original article is the default.
- The modebar (`<div id="modebar">`) gives **Skim / Expand all** and the language switch. "Expand all" opens every fold and lists each section's term cards inline, so test the page in that mode too.

### 3.4 Mobile
Test at 390 px. Charts must redraw from `clientWidth` (use the `watch(el, fn)` helper) and have a narrow layout:
- shorter row labels
- fewer axis ticks
- Sankey middle-node labels moved below the chart with leader lines
- flowcharts re-laid out vertically

No horizontal scroll. Tap targets at least 44 px. Cards become bottom sheets automatically.

### 3.5 Visual identity
Each article gets its own palette and type pairing, suited to its subject. Keep the CSS variables the shared layer reads: `--acc-l2`, `--fold-bg`, `--hl-l2`, `--mode-on-ink`, `--line`. On a dark page, also set the card colours (`--pop-acc`, `--pop-link`, `--pop-mute`, `--pop-line`, `--pop-x-bg`). Cards stay white, so those colours must read on white.

### 3.6 Implementation notes (bugs we have hit)
- **Apostrophes break single-quoted JS strings.** `LK('DHH's point', …)` is a syntax error, and it kills the whole page. Use the typographic ’ in script text. After writing a page, extract the last `<script>` and run `node --check` on it; it catches this before the browser check does.
- **Wrap SVG text yourself.** A `wrap(sel, width)` helper should split English on spaces and Chinese on characters (`[...text]`), then centre the block vertically. Copy it from `dhh-tobi-ai-optimism`.
- **When a label doesn't fit its bar,** measure it with `getComputedTextLength()`. Then move it outside the bar (to the left, end-anchored, in the bar's colour) or shorten the label. Don't let it silently disappear: check the screenshots for empty bars.
- **Arrowhead marker ids must be unique** per chart and per variant (`a2w`, `a2n`, …), because several SVGs share one document.
- **A legend built from bilingual data** goes in with `insertAdjacentHTML` and `TB()`, so bi mode shows both languages.
- **Mobile table labels** come from the visible `<th>` text at runtime, not from hard-coded `data-h="English"`. Otherwise the Chinese view shows English labels.
- **Toggles** (`#m2 button[data-m]`) store a logic key (`'pm'`, `'pdi'`), redraw by calling the chart function with the current `clientWidth`, and sync the `.on` class.

---

## Bilingual authoring (required)

Every page ships in three languages from one file: English, Chinese, and English + Chinese. The reader switches with `?lang=en|zh|bi` or the switch in the modebar; the choice is remembered.

**Write both languages yourself, as commentary in your own words.** Don't translate the original, and don't quote it at length in either language.

**Static text: pair at block level.**
```html
<p><span lang="en">English sentence.</span><span lang="zh">中文句子。</span></p>
```
- Put the `zh` span directly after its `en` sibling. In `bi` mode the Chinese shows under the English.
- Put the pair inside each `<h1>`/`<h2>`/`<p>`/`<summary>`/`<li>`; don't put a `<p>` inside a span.
- Terms go inside both spans, with the same `data-k` and `data-a`.

**Script text: never write a bare Chinese or English label.**

| Helper | Use for | In `bi` mode |
|---|---|---|
| `LK(en, zh)` | A bilingual value stored in data | — |
| `L(en, zh)` | Short labels and SVG text | English |
| `T(obj)` | Same as `L`, for an `LK` object | English |
| `LB(en, zh)` | HTML in cards, lists, tooltips | Both, stacked |
| `TB(obj)` | Same as `LB`, for an `LK` object | Both, stacked |

Rules for script text:
- **Logic keys stay separate from labels.** Branch on English keys (`src === 'timer'`) or flags (`{client: true}`), never on display text (`/客户/.test(text)`). Labels change with language; keys don't.
- Don't name a local variable `L`; it shadows the helper.
- **Gloss cards:** `{t: LK(…), b: LK(…), l: [[LK('link text', '链接文字'), url, domain]]}`.
- **Anchors** use `data-a`, never `id`, because each term appears twice, once per language.

---

## Stage 4 · Ship

1. **Make the page.** Copy `templates/article.html` to `articles/<id>/index.html`.
   - Use an `id` of lowercase letters, digits and hyphens.
   - Replace `ARTICLE-ID` in `E2H.init`.
2. **Register it** at the top of `articles.js`:
   ```js
   { id: "<id>", title: { en: "…", zh: "…" }, path: "articles/<id>/index.html", date: "YYYY-MM-DD",
     note: { en: "one line", zh: "一句话" } },
   ```
3. **Add cross-article links** to `concepts.js` (Stage 2), with the independent check done.
4. **Run the checks:**
   ```
   python3 tools/check.py             # static: registration, language pairing, anchors, gloss keys
   python3 tools/check.py --browser   # renders every page in en/zh/bi at 390/1100, deep links
   ```
   Fix everything until it prints `ALL CHECKS PASSED`.
5. **Look at it.** Take screenshots in `en` and `bi` at 390 and 1100 px and open a few cards. The checks catch leaks and errors, not ugliness.
   ```
   python3 tools/shots.py <id>          # one PNG per section, per language, per width, into /tmp/e2h-shots/<id>/
   ```
   View every section's screenshots. Look for overlapping labels, labels that vanished from bars, clipped text at 390 px, and arrows crossing boxes. Expect to fix something; the first pass of this kind of chart almost always has a collision.
6. **Update the READMEs** (`README.md`, `README.zh.md`, `README.zh-en.md`) if you changed a convention.
7. **Commit and push.** If the user hasn't said otherwise, write the commit message in English. GitHub Pages updates in a minute or two.
   - Pull first (`git pull --ff-only`). Other sessions add articles to `articles.js` too, and you don't want to overwrite their entry.
   - From a cloud session the GitHub Pages API may be blocked. To confirm the deploy, open the live article URL in a browser a minute after pushing, rather than polling the API.
8. **Tell the user the links:**
   - `https://<user>.github.io/<repo>/?lang=en#<id>`
   - `…?lang=zh#<id>`
   - `…?lang=bi#<id>`

### Before you call it done
- [ ] The `<h1>` is a claim; reading the `<h2>`s alone gives the argument.
- [ ] Every chart has a note saying *illustrative* or naming its data source.
- [ ] Every current-world fact was looked up, not recalled.
- [ ] Nothing is attributed to the author that the source doesn't say.
- [ ] Every cross-article link was checked by an agent that didn't write it.
- [ ] `tools/check.py --browser` passes.
- [ ] English and Chinese are both written as commentary, not as a translation of the original.
