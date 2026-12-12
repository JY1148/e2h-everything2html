// 文章清单：新增文章时，在数组最前面加一行即可（最新的排第一个，默认打开）。
// id    : 只用英文小写、数字和连字符，会出现在网址 #id 里
// title : 标签上显示的短标题
// path  : 文章 HTML 的相对路径
// date  : 发布日期
// note  : 一句话简介
window.ARTICLES = [
  {
    id: "always-on-agents",
    title: "常驻 agent 怎么搭",
    path: "articles/always-on-agents/index.html",
    date: "2026-12-12",
    note: "解读 Anthropic《Building always-on agents》：收件箱、定时器、记忆、权限、发件箱"
  },
  {
    id: "multiagent-engineering",
    title: "多智能体的工程新难题",
    path: "articles/multiagent-engineering/index.html",
    date: "2026-12-12",
    note: "解读 Katelyn Lesse 长文：基础设施、身份权限、安全隔离、监控熔断"
  }
];
