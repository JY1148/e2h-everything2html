# e2h · everything2html

[English](README.md) · **中文** · [English + 中文](README.zh-en.md)

把值得细读的文章拆开、补上背景知识，做成可交互的 HTML 页面，通过 GitHub Pages 发布：https://jy1148.github.io/e2h-everything2html/

每篇都有三个语言版本：英文、中文、中英对照。用页面上的切换按钮，或在网址后加 `?lang=en`、`?lang=zh`、`?lang=bi`，选择会被记住。

## 结构

```
index.html                  首页：按主题分区展示文章（分区定义在 articles.js 的 TOPICS）
articles.js                 文章清单（顺序、双语标题和简介、路径）
concepts.js                 跨文章概念库，记录每篇各自怎么讲它
articles/<id>/index.html    每篇文章一个文件夹
lib/e2h-layers.js           共享层：术语卡片、图表卡片、折叠块、速读/全部展开、右上角悬浮的“首页”和“语言”按钮、动态示意图（E2H.chain、E2H.anim）
lib/d3-*.min.js             D3 与 d3-sankey（本地副本）
templates/article.html      新文章的起点模板
tools/check.py              每次推送前运行的检查
.claude/settings.json       在 Claude Code 会话里自动运行这些检查的 hooks
tools/shots.py              截图，用来肉眼检查页面
.claude/skills/e2h-add-article/SKILL.md   给 agent 的新增文章指南（从这里开始）
AGENTS.md                   给各类编程 agent 的入口，指向上面的 skill
```

直接链接到某篇：`https://jy1148.github.io/e2h-everything2html/?lang=zh#<id>`；链接到其中某个术语：`#<id>/<anchor>`。

## 新增一篇文章

完整流程见 [skill](.claude/skills/e2h-add-article/SKILL.md)。简要来说：

1. **消化**：
   - 读完原文全文。
   - 用一句话写出它的论点。
   - 把内容拆成单元，给每个单元标上信息类型（时间、流向、部分与整体、比较、结构、决策……）。
   - 查清读者缺的背景知识。
2. **关联**：
   - 在 `concepts.js` 登记共有概念。
   - `say` 里只写原文确实说过的话；属于推断的关联标 `infer: true`。
   - 上线前，交给一个没参与写作的 agent，对照两篇原文核对。
3. **呈现**：
   - 按信息类型选图（甘特图、桑基图、堆叠条、斜率图、矩阵、流程图……）。
   - 每节先给结论。
   - 信息分三级。
   - 手机和电脑都要排好版。
4. **发布**：
   - 复制 `templates/article.html`，在 `articles.js` 里登记。
   - 运行 `python3 tools/check.py --browser`，再用 `python3 tools/shots.py <id>` 截图检查页面，然后推送。
   - 在 Claude Code 里，这些检查也会自动运行（`.claude/hooks/e2h_guard.py`）：会话要结束而网站文件有改动时，跑静态检查；`git push` 之前，跑浏览器检查；不通过就以退出码 2 结束，把 Claude 打回去修。强制推送会被直接拒绝。

## 信息分层

- **一级（直接看到）**：每节一个结论式标题、三四句要点和一张主图。只读一级内容，应该能看懂全文的论证。
- **二级（悬停或点击）**：术语卡片、图表数据说明、原文的细节论述、背景知识、模拟器。电脑上悬停出现卡片，点击后固定；手机上点击后从底部弹出。
- **三级（二级卡片里的链接）**：外部来源，以及页内链接（`#id`）。页内链接会自动展开对应的折叠块并滚动过去。

“全部展开”模式会打开所有折叠块，并在每节末尾列出本节的术语卡片。

## 双语约定

- **静态文字**：在每个标题或段落里写成一对：`<span lang="en">…</span><span lang="zh">…</span>`。CSS 按当前语言显示对应的一个；中英对照模式下，中文排在英文下方。
- **脚本里的文字**：用这几个函数：
  - `LK(en, zh)`：存数据；
  - `L` / `T`：短标签和图表文字；
  - `LB` / `TB`：卡片里的 HTML。
- **逻辑键**：用英文，并且和显示文字分开。不要根据显示文字做判断。
- **锚点**：概念锚点用 `data-a`，不用 `id`，因为每个术语会出现两次。
- **写法**：两种语言都是我们自己写的解读，不是原文的翻译。

## 跨文章概念关联

`concepts.js` 登记出现在多篇文章里的概念，写清两篇之间的关系，以及每篇各自怎么讲它。

- 术语后面的 `↔` 表示它连着另一篇文章，卡片里的“在另一篇里”可以直接跳过去。
- 属于推断的关联，卡片上会注明。
- `concepts.js` 开头的注释记录了每次独立核对。
