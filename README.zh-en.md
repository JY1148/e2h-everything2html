# e2h · everything2html

[English](README.md) · [中文](README.zh.md) · **English + 中文**

e2h takes articles worth reading closely, adds the background a reader needs, and turns each one into an interactive HTML page. The pages are published with GitHub Pages: https://jy1148.github.io/e2h-everything2html/
把值得细读的文章拆开、补上背景知识，做成可交互的 HTML 页面，通过 GitHub Pages 发布。

Every page comes in three languages: English, Chinese, and English + Chinese. To switch, use the switch on the page or add `?lang=en`, `?lang=zh` or `?lang=bi` to the URL.
每篇都有三个语言版本：英文、中文、中英对照。用页面上的切换按钮，或在网址后加 `?lang=…`。

## Structure · 结构

```
index.html                  home page by topic · 首页：按主题分区
articles.js                 article list · 文章清单（双语标题和简介）
concepts.js                 cross-article concepts · 跨文章概念库
articles/<id>/index.html    one folder per article · 每篇一个文件夹
lib/e2h-layers.js           shared layer · 共享层：卡片、折叠、速读/全部展开、悬浮按钮（首页、语言）、动态示意图
lib/d3-*.min.js             D3 + d3-sankey, vendored · 本地副本
templates/article.html      starting template · 新文章模板
tools/check.py              pre-push checks · 推送前检查
.claude/settings.json       hooks that run the checks · 自动运行检查的 hooks
tools/shots.py              screenshots for review · 截图人工检查
.claude/skills/e2h-add-article/SKILL.md   how an agent adds an article · 给 agent 的新增文章指南
AGENTS.md                   pointer to the skill · 指向 skill 的入口
```

To link straight to an article: `…/?lang=bi#<id>`. To jump to a term in it: `#<id>/<anchor>`.
直接链接到某篇：`…/?lang=bi#<id>`；链接到其中的术语：`#<id>/<anchor>`。

## Adding an article · 新增一篇文章

The full process is in [the skill](.claude/skills/e2h-add-article/SKILL.md).
完整流程见 [skill](.claude/skills/e2h-add-article/SKILL.md)。

1. **Digest · 消化**:
   - Read the whole source and state its argument in one sentence.
     读完全文，用一句话写出论点。
   - Break it into content units, each tagged with an information type.
     把内容拆成单元，给每个单元标上信息类型。
   - Look up the background the reader is missing.
     查清读者缺的背景知识。
2. **Connect · 关联**:
   - Register shared concepts in `concepts.js`, with `say` limited to what each source actually says; mark inferences `infer: true`.
     在 `concepts.js` 登记共有概念，`say` 只写原文说过的话，推断标 `infer: true`。
   - An agent that didn't write the link checks it against both originals.
     由没参与写作的 agent 对照两篇原文核对。
3. **Present · 呈现**:
   - Choose a chart by information type.
     按信息类型选图。
   - Lead each section with its insight.
     每节先给结论。
   - Use three levels of information, and lay the page out for phones as well as desktop.
     信息分三级，手机和电脑都要排好版。
4. **Ship · 发布**:
   - Start from the template and register the article in `articles.js`.
     从模板开始，在 `articles.js` 里登记。
   - Run `python3 tools/check.py --browser`, look at the page with `python3 tools/shots.py <id>`, then push.
     运行 `python3 tools/check.py --browser`，再用 `python3 tools/shots.py <id>` 截图检查页面，然后推送。
   - In Claude Code the checks also run by themselves (`.claude/hooks/e2h_guard.py`): static check on stop, browser check before `git push`; a failure exits 2. Force pushes are refused.
     在 Claude Code 里这些检查会自动运行：结束会话时跑静态检查，`git push` 前跑浏览器检查；不通过以退出码 2 结束。强制推送会被拒绝。

## Three levels of information · 信息分层

- **Level 1, visible · 一级，直接看到**: each section has a heading that states a finding, three or four sentences and one main chart.
  每节一个结论式标题、三四句要点和一张主图。
- **Level 2, hover or tap · 二级，悬停或点击**: term cards, chart details, supporting arguments, background and simulators.
  术语卡片、图表说明、细节论述、背景知识、模拟器。
- **Level 3, links in cards · 三级，卡片里的链接**: external sources, plus in-page links that open the matching fold.
  外部来源，以及会展开对应折叠块的页内链接。

## Bilingual conventions · 双语约定

- **Static text · 静态文字**: write a pair, `<span lang="en">…</span><span lang="zh">…</span>`, inside each heading or paragraph.
  在每个标题或段落里写成英中一对。
- **Script text · 脚本文字**: use `LK` for stored data, `L`/`T` for labels and chart text, and `LB`/`TB` for HTML in cards.
  `LK` 存数据，`L`/`T` 用于标签和图表文字，`LB`/`TB` 用于卡片里的 HTML。
- **Logic keys · 逻辑键**: keep them in English and separate from the labels.
  用英文，并且和显示文字分开。
- **Anchors · 锚点**: use `data-a`, not `id`.
  用 `data-a`，不用 `id`。
- **Wording · 写法**: both languages are our own commentary, not translations of the original.
  两种语言都是我们自己写的解读，不是原文的翻译。

## Cross-article concepts · 跨文章概念关联

`concepts.js` records how the articles relate on each shared concept and how each article treats it. A `↔` after a term links to the other article, and inferred links are labelled on the card.
`concepts.js` 记录每个共有概念在两篇之间的关系，以及各篇怎么讲它。术语后的 `↔` 可以跳到另一篇，推断出来的关联会在卡片上注明。
