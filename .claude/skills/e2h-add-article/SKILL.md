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

Tools you will need, and what each is for:

| Step | Tool |
|---|---|
| Read a web article | Fetch the page; if it needs JavaScript or a sign-in, open it in a real browser and read the page text |
| Read a video or podcast | A full transcript (see 1.1a), read out of a browser |
| Look things up | Web search: one search per claim or figure, and separate searches for each side of a contested question |
| Keep the source | Save the full transcript or text somewhere the user can see it (for example their Notion), not only in a scratch file |
| Build | Python or Node for any arithmetic you show; D3 (vendored) for charts |
| Check | `tools/check.py --browser` (Playwright), then `tools/shots.py` to look at the result |
| Ship | git; `push.negotiate=true` when pushing from a shallow clone |

Shared code you use but normally don't change: `lib/e2h-layers.js` (layers, cards, modes, and the floating Home + Language buttons every page gets from `E2H.init`), `lib/d3-*.min.js`, `index.html` (the home page, built from `articles.js`, grouped by `TOPICS`).

Navigation: there is no top bar. Each article gets two floating buttons at the top right, **Home** and **Language**, added by `E2H.init`; don't add your own nav or language switch. They take the top ~56 px on the right, and the shared layer adds 44 px of top padding to the body to make room.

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
- **Bilibili, official subtitles first.** `/x/web-interface/view?bvid=…` gives the `cid`; `/x/player/v2?aid=…&cid=…` (or the WBI-signed `/x/player/wbi/v2`) lists subtitle tracks. AI subtitles are usually shown only to signed-in users, so call these with `fetch(…, {credentials:'include'})` from a tab on bilibili.com, where the user's own sign-in applies. Never ask for a password. Many videos have no track at all.
- **No subtitles: a transcription service the user already uses, in the browser.** BibiGPT (bibigpt.co) worked for a Bilibili video: paste the link, wait for the summary, open the 字幕脚本 (subtitle script) tab. Its list is virtualised, so only the rows on screen exist in the page. Scroll the list's scroll container step by step in a script, collect every `mm:ss text` row into a Map, sort by time, store it on `window`, and read it back in slices small enough for the tool's output limit. Running it uses the user's quota on that service, so say so.
- **Check that the transcript is complete.** The last timestamp should be close to the video's length, with no gap over 20 seconds that isn't music or silence. Count the lines.
- **Label machine transcripts.** Say on the page (Sources note) that it is AI speech-to-text and which tool made it. These transcripts break numbers (`4 1 2 3. / 3亿` is 4123.3亿) and split English words; fix them only where the meaning is certain.
- If the sandbox can't reach the site and no browser is connected, say so; don't write the page from the description.
- The `en` byline must contain no Chinese characters (`check.py` flags them). Translate the channel or author name and keep the original in the `zh` span.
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
- **Check the source's own numbers and citations.** Search for each figure the author gives. If the author cites a study, find the paper and read its abstract, so you can say what it actually covers. A figure you could not confirm stays attributed to the author ("as stated in the video").
- **Watch for revisions and slips.** If a figure was revised after publication, show both values and say which one the author used. If the author gets a date or fact wrong, keep their account in the commentary and note the correction in the chart note or the term card. Don't silently fix it, and don't silently repeat it.

### 1.4b Contested topics: show the other side
If the source argues one side of a political, economic or otherwise contested question, add a final section titled as a finding about the disagreement. Make its first sentence say it is ours, not the author's.
- Search separately for each opposing position; one neutral query tends to return one side.
- Prefer named, primary voices: research institutes, central banks, published papers, named economists.
- Use a comparison table (question · the source's view · other views), written in your own words, with every voice in Sources.
- Note where critics partly agree with the source; it isn't a debate to win.

### 1.5 Pick the 4–7 insights the page will be built on
- From the units, choose the ones that carry the argument. Each becomes a section.
- Order them by the argument's logic, not by the source's paragraph order.
- The first section should be the most surprising true thing in the piece.

---

## Stage 2 · Connect: link it to the site

Read `concepts.js` and skim the other articles' term cards. A quick way to list a page's cards: `sed -n '/E2H.init/,$p' articles/<id>/index.html | grep -oE "^\s*[a-z0-9_]+:\{t:LK\('[^']*'"`. If articles were pushed while you worked (see Stage 4), do this again for them. For each concept in the new article that another article also covers, decide whether they are genuinely about the same thing.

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

### 3.0 Two animated diagrams every page gets
Readers grasp an argument faster when they can see it move. Every page has:

1. **An argument map at the top** (`E2H.chain`). It has one box per section: a two-to-four-word label, a one-sentence takeaway (the section's finding), and a link to the section. It plays itself while on screen, and tapping a box jumps to that section. Write the takeaways last, from the finished `<h2>`s, and keep them consistent with them. Put it in `<div class="w e2h-argwrap"><div id="argmap"></div></div>`, just before the first `<section>`.
2. **At least one mechanism animation** (`E2H.anim`) in the section that explains how something works: cause → effect, a request's path through a system, money or goods flowing, a before/after process.

#### Diagram rules
These are adopted from [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) (SKILL.md, `references/animation.md`, `primitives-core.md`, `primitive-annotation.md`). The engine enforces most of them, and its geometry check fails the build for the rest.

**Before drawing:**
- Ask: would the reader learn more from this than from a well-written paragraph or a three-column table? If not, don't draw.
- **The best move is usually deletion.** Every node is a distinct idea; two nodes that always travel together are one. Every arrow carries information; if layout already says it, remove the arrow. Run the remove test on nodes, arrows and labels.
- **Budget per diagram:** ≤9 nodes, ≤12 arrows, ≤8 steps (aim for 4–6). Over budget, split it into an overview and a detail.

**What the engine does for you:**
- **Connectors** are orthogonal with rounded corners (r = 8). There are no diagonals and no curves. Each connector takes the shortest route that crosses no other box and stays in the frame. Several connectors on one box edge get separate attach points. Parallel runs stay at least 12 px apart.
- **Static first.** The resting frame is the complete picture: every node and every arrow, with `focus` (≤2 nodes) in the accent colour. On first sight the diagram plays its steps **once** and ends on that complete picture. It never restarts on re-entry; there is a Replay button and an R key.
- **Reduced motion and print** show the complete picture plus a numbered list of every step's caption. So does "Expand all".
- **Controls:**
  - buttons: Previous, Play/Pause, Next, Replay (44 px), plus step dots and a final dot for the complete picture;
  - keyboard: ← →, Home / End, Space, R;
  - captions are announced only after a user action.
- **Accessibility:** the SVG carries `role="img"` and a `<title>` (from `kick`) and `<desc>` (from `desc`, else the captions).

**How to write the spec:**
- **Accent on one element per step.** That is the step's focal node (`f`, or the last node in `on`). Other active nodes get an ink outline, not the accent.
- **State is never colour alone.** `bad` adds a dashed red outline and a "!" badge; `off` adds a dotted outline, greys the node out and adds a "×" badge. Say what happened in the caption too.
- **Names never change.** `swap` adds a status line under the node's name ("Wakes up", "Dearer in dollars ↑") instead of replacing it.

**Geometry check** (`el.dataset.geom`, run by `check.py --browser` at 390 and 1100 px). It fails when:
- two boxes overlap or sit closer than 8 px;
- a box leaves the frame;
- a box's name or any step's status doesn't fit inside it;
- a connector passes behind a box it doesn't join;
- two connectors run closer than 12 px;
- a diagram is over budget.

Fix findings by **restructuring** first: delete a redundant arrow, flip the flow direction, merge nodes, shorten a label. Nudge coordinates only after that.

**Spec writing:**
- 4–7 steps, each caption one sentence a reader could repeat.
- Captions follow the same attribution rules as the text.
- Every diagram has a `note` saying what is illustrative.
- Give every node a narrow layout (`n:{x,y,w,h}`) and set `nh`. Three boxes in a row at 390 px need `w` ≤ 96.
- Labels wrap automatically: Chinese by character (never starting a line with closing punctuation, never leaving one character alone), English by word. Keep names under ~30 characters and statuses under ~20.

**Chart callouts** (diagram-design's annotation primitive), for the static charts:
- at most two per chart, in the margins;
- an italic serif phrase, a dashed leader (`4,3`), and a small landing dot on the point the `<h2>` names;
- never a solid arrow;
- never a label the chart should carry directly.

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
- The modebar (`<div id="modebar">`) gives **Skim / Expand all**. The language menu is the floating button at the top right. "Expand all" opens every fold and lists each section's term cards inline, so test the page in that mode too.

### 3.4 Mobile
Test at 390 px. Charts must redraw from `clientWidth` (use the `watch(el, fn)` helper) and have a narrow layout:
- shorter row labels
- fewer axis ticks
- Sankey middle-node labels moved below the chart with leader lines
- flowcharts re-laid out vertically

No horizontal scroll. Tap targets at least 44 px. Cards become bottom sheets automatically.

### 3.5 Visual identity
Each article gets its own visual world, taken from its subject. This section distills four references: [anthropics/skills `frontend-design`](https://github.com/anthropics/skills/tree/main/skills/frontend-design), [pbakaus/impeccable](https://github.com/pbakaus/impeccable) (its Read mode and craft floor), [nicobailon/visual-explainer](https://github.com/nicobailon/visual-explainer) (style guide), and [op7418/guizang-ppt-skill](https://github.com/op7418/guizang-ppt-skill) (magazine principles and checklist).

**Plan the tokens before writing CSS**, as a short comment at the top of `<style>`:
- **Colour:** 4–6 named hex values. 90% of the page is neutral; one accent marks only what the reader must look at now, and status colours mean status.
- **Type:** one or two families with clearly different roles. Pick them for this subject, not by habit.
- **Layout:** one sentence, e.g. "narrow reading column, wide figures, flush left".
- **The one bold move:** one memorable thing taken from the subject's world, with everything around it quiet. Existing examples:
  - `dhh-tobi-ai-optimism`: a start-light gantry that lights once (recorded trackside; "lights out" = the reset).
  - `always-on-agents`: a night band in the header whose amber ticks are the runs of the illustrative day.
  - `multiagent-engineering`: a blueprint sheet on a 24 px grid.
  - `rmb-exports`: a ruled ledger masthead.

  A bold move should carry information where it can, like the night band.

**Check the plan against the AI defaults.** If a choice is one of these and the subject didn't ask for it, change it:
1. Warm cream (~#F4F1EA) with a serif display and a terracotta accent.
2. Near-black with one bright acid-green or vermilion accent.
3. Broadsheet hairlines, zero radius, dense newspaper columns.
4. The SaaS card kit: identical rounded cards with soft grey shadows and gradient washes.
5. Template chrome:
   - all-caps eyebrows above headings;
   - "A · B · C" meta strings;
   - "→" appended to links;
   - monospace as a "technical" costume.

**Never** (`check.py` fails on most of these):
- An eyebrow or kicker label above a heading (`class="kick"` and the like). The `<h2>` is the claim; the argument map shows the sequence.
- A headline with one word or phrase in a different colour, italic or weight (any element in `<h1>` other than the language spans and term cards).
- Gradient text.
- A coloured bar down one side of a rounded box. Use a full border or a tint; if the bar encoded a category, colour the full border instead.
- Link or button text ending in "→" or "↗". Name the action ("Read the Identity section").
- Emoji as icons. Use one SVG icon set with a consistent stroke.
- Infinite decorative CSS animations (pulsing dots, shimmer). Motion shows change, once. One orchestrated moment per page is plenty.
- `01 / 02 / 03` markers on content that is not a sequence.

**Bylines are sentences:** "A close reading of “Title” by Author, published on 13 November 2026." Not "Author · date · 13 min".

**For reading pages** (impeccable's Read mode, visual-explainer's Paper register):
- Body text measure 60–75 characters, flush left.
- More space above a heading than below it.
- On each screen, one dominant element.
- Figures can go wider than the text column.

**Annotate charts:** add one or two notes on the chart itself, at the point the `<h2>` names, as a short leader line and a plain phrase. A reader on a phone won't hover.

**Fonts:** Google Fonts don't load in the sandbox, so local screenshots show fallback faces (Arial, Times). After pushing, check typography on the live site in a real browser.

**On autoplay:** visual-explainer advises steppers to open on the complete picture and never autoplay. For e2h the user chose autoplay while on screen. Keep `E2H.anim` as it is (pauses off screen, and never plays under reduced motion).

**Palette contract:** keep the CSS variables the shared layer reads: `--acc-l2`, `--fold-bg`, `--hl-l2`, `--mode-on-ink`, `--line`. On a dark page, also set the card colours (`--pop-acc`, `--pop-link`, `--pop-mute`, `--pop-line`, `--pop-x-bg`). Cards stay white, so those colours must read on white.

### 3.6 Implementation notes (bugs we have hit)
- **Apostrophes break single-quoted JS strings.** `LK('DHH's point', …)` is a syntax error, and it kills the whole page. Use the typographic ’ in script text. After writing a page, extract the last `<script>` and run `node --check` on it; it catches this before the browser check does.
- **Wrap SVG text yourself.** A `wrap(sel, width)` helper should split English on spaces and Chinese on characters (`[...text]`), then centre the block vertically. Copy it from `dhh-tobi-ai-optimism`.
- **When a label doesn't fit its bar,** measure it with `getComputedTextLength()`. Then move it outside the bar (to the left, end-anchored, in the bar's colour) or shorten the label. Don't let it silently disappear: check the screenshots for empty bars.
- **Arrowhead marker ids must be unique** per chart and per variant (`a2w`, `a2n`, …), because several SVGs share one document.
- **A legend built from bilingual data** goes in with `insertAdjacentHTML` and `TB()`, so bi mode shows both languages.
- **Mobile table labels** come from the visible `<th>` text at runtime, not from hard-coded `data-h="English"`. Otherwise the Chinese view shows English labels.
- **Row labels on bar and Gantt charts** get clipped on the left when long. The template's `rowLabels(g, nar, w, lw, by, bh)` wraps them: right-aligned in a label column of `Math.min(400, w*.4)` on wide screens, above the bar on narrow ones (then rows of about 70 px with bars starting at y≈40). It uses the template's `lines()`/`txt()` wrap helpers.
- **Halo text that crosses a line or bar.** The template's `halo(selection)` paints a background-coloured stroke under the text, so a zero line or axis doesn't cut through a label.
- **Box-and-arrow diagrams can be HTML** instead of SVG: a flex row of boxes and arrow cells that becomes a column under 760 px needs no layout maths. Bind them with `E2H.bind(d3.selectAll(…))` like any chart (`articles/rmb-exports`, section 4).
- **Simulators** draw from a preset first, so level 1 is complete without touching anything. Show a line above the chart saying "Preset: …" or "Your numbers: …", put the sliders in a fold, and add a reset button.
- **Fills with `light-dark()` colours:** use `style('fill','var(--x)')`, not `attr('fill', css('--x'))`; the computed value is not a colour an SVG attribute accepts.
- **Regexes for Chinese in scripts** must use escapes (`/[\u3400-\u9fff]/`). Some editing tools write the literal characters instead, and `check.py` then flags the line; grep for `u3400` after editing.
- **Shared motion (lib/e2h-layers.js, free on every page):** reading-progress bar, the Skim / Expand-all switch as a sliding two-edge pill (arrow keys, Home, End), term cards that scale out of the term that opened them, a bottom sheet that slides up on phones, folds that ease open when clicked (Expand all and deep links stay instant), and a press spring on the floating buttons and diagram controls. Each plays once per action, none loops, all switch off under reduced motion. Don't restyle `.e2h-mode`, `.e2h-pop` or `details.fold` per article; if a page needs its own press spring, add `class="e2h-press"`.
- **Original images from X posts** (e.g. an author's screenshots): show them through X's own embed, not as copied or hotlinked files, so they stay attributed and on X. Copy the `figure.xp` pattern from `articles/morozov-ai-revision`: a placeholder that describes the image in our words, a figcaption with a link to the post, and `widgets.js` loaded only when a post nears the screen. If X can't load (the sandbox, some networks), the description and link remain. Numbers you redraw from such a screenshot are data: say so in the note, and check that your totals match the ones the screenshot prints.
- **Toggles** (`#m2 button[data-m]`) store a logic key (`'pm'`, `'pdi'`), redraw by calling the chart function with the current `clientWidth`, and sync the `.on` class.

---

## Bilingual authoring (required)

Every page ships in three languages from one file: English, Chinese, and English + Chinese. The reader switches with `?lang=en|zh|bi` or the floating Language button; the choice is remembered.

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
1b. **Make the head image** `articles/<id>/head.svg`: an original flat illustration of the article's central image, in the page's own palette, 1200×800, no text (it must work in en, zh and bi). Keep what matters inside the middle 1200×600 band: the article shows it at 2:1 under the floating buttons, the home page crops it to 3:2 as the card image. The shared layer inserts it at the top of the header; you don't add markup. No photos of real people, no copied artwork or logos.
2. **Register it** at the top of `articles.js`:
   ```js
   { id: "<id>", image: "articles/<id>/head.svg", title: { en: "…", zh: "…" }, path: "articles/<id>/index.html", date: "YYYY-MM-DD",
     topic: "<a TOPICS key>", kind: "essay|podcast|video|paper|talk",
     note: { en: "one line", zh: "一句话" } },
   ```
   - `topic` decides which section of the home page the card sits in. Use an existing key from `TOPICS` at the bottom of `articles.js` when one fits. Add a new topic only when none does. A topic has a `key` (not `id`), a bilingual `name` and `blurb`, and a `color` that reads on a dark background. Ask the user before adding one if they are around.
   - `kind` picks the card's cover art (lines for an essay, a waveform for a podcast, a play button for a video) and its badge.
   - The home page opens with one tile per topic showing how many pages it has. The minimum requirement is that every tile is visible without scrolling, on a phone too; `check.py --browser` fails if not. If topics multiply to the point where that breaks, merge topics or make the tiles smaller, and don't drop the counts.
3. **Add cross-article links** to `concepts.js` (Stage 2), with the independent check done.
4. **Run the checks:**
   ```
   python3 tools/check.py             # static: registration, language pairing, anchors, gloss keys, design anti-patterns
   # In Claude Code these also run as hooks (.claude/settings.json → .claude/hooks/e2h_guard.py):
   #   Stop: static check when site files changed; PreToolUse(Bash): browser check before `git push`, force pushes refused.
   #   A failing hook exits 2, which sends you back to fix it. Don't work around it; fix what it reports.
   python3 tools/check.py --browser   # renders every page and the home page in en/zh/bi at 390/1100, floating buttons, old #id redirects, deep links
   ```
   Fix everything until it prints `ALL CHECKS PASSED`.
5. **Look at it.** Take screenshots in `en` and `bi` at 390 and 1100 px and open a few cards. The checks catch leaks and errors, not ugliness.
   ```
   python3 tools/shots.py <id>                # one PNG per section, per language, per width, into /tmp/e2h-shots/<id>/
   python3 tools/shots.py <id> --charts       # also one PNG per chart, the quickest way to spot clipped labels
   python3 tools/shots.py <id> --card huang   # open a specific term card instead of the first one
   ```
   It blocks Google Fonts (so a sandbox without internet renders quickly) and prints any JS errors.
   View every section's screenshots. Look for overlapping labels, labels that vanished from bars, clipped text at 390 px, and arrows crossing boxes. Expect to fix something; the first pass of this kind of chart almost always has a collision.
6. **Update the READMEs** (`README.md`, `README.zh.md`, `README.zh-en.md`) if you changed a convention.
7. **Commit and push.** If the user hasn't said otherwise, write the commit message in English. GitHub Pages updates in a minute or two.
   - Pull first (`git pull --ff-only`). Other sessions add articles to `articles.js` too, and you don't want to overwrite their entry.
   - If the push is still rejected because main moved, fetch with a depth (`git fetch --depth=50 origin main`), rebase only your own commits (`git rebase --onto origin/main <base>`), and resolve `articles.js` by keeping **both** entries, newest date first. If someone changed the same guide or tool you changed, merge the two rather than adding a second version. Then repeat Stage 2 for any new article, rerun `check.py --browser` (it now renders theirs too), and push.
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
- [ ] For a video or audio source: the transcript is complete (last timestamp near the end, no unexplained gaps) and labelled with how it was made.
- [ ] The source's own figures and citations were checked; revisions and slips are noted, not silently fixed.
- [ ] A contested argument has a "where others disagree" section, marked as ours.
- [ ] `tools/check.py --browser` passes.
- [ ] You looked at every `tools/shots.py` image at both widths.
- [ ] English and Chinese are both written as commentary, not as a translation of the original.
