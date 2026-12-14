# e2h · everything2html

把值得细读的文章拆开、补上背景知识，做成可交互的 HTML 页面，通过 GitHub Pages 发布。

## 结构

```
index.html          首页：顶部标签栏切换文章，下方嵌入阅读
articles.js         文章清单（标签顺序、标题、路径）
articles/<id>/index.html   每篇文章一个文件夹
.nojekyll           让 GitHub Pages 原样发布文件
```

## 新增一篇文章

1. 新建文件夹 `articles/<id>/`，把页面存为 `index.html`（图片等资源也放在这个文件夹里）。
2. 在 `articles.js` 的数组最前面加一项：

```js
{ id: "<id>", title: "标签标题", path: "articles/<id>/index.html", date: "YYYY-MM-DD", note: "一句话简介" },
```

3. 提交并推送，GitHub Pages 一两分钟后更新。

直接链接到某篇文章：`https://<用户名>.github.io/<仓库名>/#<id>`

## 信息分层约定（每篇文章都遵守）

- **一级（直接看到）**：每节一个结论式标题、3–4 句要点和一张主图。只读一级内容，应该能看懂全文的论证。
- **二级（悬停或点击）**：术语卡片、图表数据说明、原文的细节论述、背景知识、模拟器。电脑上悬停出现浮层、点击固定；手机上点击后从底部弹出。
- **三级（二级卡片里的链接）**：外部来源（原文、论文、文档），以及页内的深入内容（链接到 `#id`，会自动展开对应的折叠块并滚动过去）。

实现方式：引入 `lib/e2h-layers.js`，然后

```html
<div id="modebar"></div>                                  <!-- 速读 / 全部展开 切换 -->
<span class="t" data-k="key">术语</span>                    <!-- 二级术语卡片 -->
<details class="fold" id="sim-x"><summary>动手试试：…</summary>…</details>  <!-- 二级折叠块 -->
<script>
E2H.bind(d3Selection, d => '数据说明', {links: d => [['标题','https://…','域名'], ['本页：…','#sim-x','本页']]});
E2H.init({gloss: {key: {t:'标题', b:'正文', l:[['链接文字','https://… 或 #id','域名']]}}});
</script>
```

“全部展开”模式会打开所有折叠块，并在每节末尾列出本节的术语卡片，方便通读或打印。

## 跨文章概念关联

`concepts.js` 登记出现在多篇文章里的概念。每条记录写清两篇之间的关系，以及每篇各自从什么角度讲它。术语后面的 `↔` 表示它连着另一篇文章，卡片里的“在另一篇里”可以直接跳过去（链接格式：`index.html#文章id/术语元素id`）。

新增一条关联的流程：

1. 在两篇文章里给对应术语加上 `id`（如 `<span class="t" data-k="sandbox" id="a-sandbox">`）。
2. 在 `concepts.js` 里登记，`say` 只写原文确实说过的话；原文没有直接联系的关联，标 `infer: true`。
3. 上线前，由一个没参与写作的 agent 对照两篇原文逐句核对，按核对结果修改或删除。
