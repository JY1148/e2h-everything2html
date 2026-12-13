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
