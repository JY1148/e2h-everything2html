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
