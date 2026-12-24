// Article list / 文章清单. Newest first; the newest is featured at the top of the home page.
// id    : lowercase letters, digits, hyphens; index.html#id redirects to the article
// title : {en, zh} short title
// path  : relative path to the article HTML
// date  : publish date
// topic : a key from TOPICS below; decides which section of the home page it sits in
// kind  : "essay" | "podcast" | "video" | "paper" | "talk"; drives the card art and badge
// note  : {en, zh} one-line summary
window.ARTICLES = [
  {
    id: "debt-swap",
    image: "articles/debt-swap/head.svg",
    title: { en: "The bill moved", zh: "账单换了地方" },
    path: "articles/debt-swap/index.html",
    topic: "economy",
    kind: "video",
    date: "2026-12-23",
    note: {
      en: "A Bilibili explainer on China’s local debt swap: hidden debt halved, local budgets squeezed, and the cost passed to households and future taxpayers",
      zh: "解读 B站视频：化债两年，隐性债务减半，地方两头受挤，成本传导到居民和未来的纳税人"
    }
  },
  {
    id: "secondhand-time",
    image: "articles/secondhand-time/head.svg",
    title: { en: "Secondhand time", zh: "二手时间" },
    path: "articles/secondhand-time/index.html",
    topic: "society",
    kind: "video",
    date: "2026-12-23",
    note: {
      en: "A Bilibili commentary: hours on free short dramas as “secondhand time”, lying flat as an exit, the “day-to-day people”, and the absurd clown",
      zh: "解读 B站评论视频：刷红果是“二手时间”，躺平是一种退出，还有“日子人”和荒诞的小丑"
    }
  },
  {
    id: "hallie-claude-code-practices",
    image: "articles/hallie-claude-code-practices/head.svg",
    title: { en: "Every old habit moved", zh: "老规矩都搬了家" },
    path: "articles/hallie-claude-code-practices/index.html",
    topic: "ai-agents",
    kind: "talk",
    date: "2026-11-11",
    note: {
      en: "Lydia Hallie (Anthropic) on Claude Code in late 2026: steering, approving, restricting, checking and starting sessions moved to the model, the harness and the environment",
      zh: "Anthropic 的 Lydia Hallie 谈 2026 年底的 Claude Code：引导、批准、限制、检查、开启会话，都搬到了模型、harness 和运行环境"
    }
  },
  {
    id: "morozov-ai-revision",
    image: "articles/morozov-ai-revision/head.svg",
    title: { en: "Let AI find the structure", zh: "让 AI 看清结构" },
    path: "articles/morozov-ai-revision/index.html",
    topic: "ai-future",
    kind: "essay",
    date: "2026-12-07",
    note: {
      en: "Evgeny Morozov's X threads on writing a 406-page essay with AI: citation maps, a 500-name continuity check, and a Brazil motif traced across drafts",
      zh: "解读 Evgeny Morozov 的 X 长帖：用 AI 写一篇 406 页长文——引文地图、500 人连戏检查、巴西母题在各版草稿里的生长"
    }
  },
  {
    id: "rmb-exports",
    image: "articles/rmb-exports/head.svg",
    title: { en: "A stronger yuan, still-rising exports", zh: "人民币升值，出口还在涨" },
    path: "articles/rmb-exports/index.html",
    topic: "economy",
    kind: "video",
    date: "2026-12-14",
    note: {
      en: "A Bilibili video's case that exchange rates follow economic strength: dollar-priced inputs, intermediate goods, two studies, and who moved the factories",
      zh: "解读 B站视频：汇率是实力的结果——美元计价的原料、中间品、两项研究，以及工厂是谁搬走的"
    }
  },
  {
    id: "dhh-tobi-ai-optimism",
    image: "articles/dhh-tobi-ai-optimism/head.svg",
    title: { en: "The case for AI optimism", zh: "AI 乐观的理由" },
    path: "articles/dhh-tobi-ai-optimism/index.html",
    topic: "ai-future",
    kind: "podcast",
    date: "2026-12-13",
    note: {
      en: "DHH and Tobi Lütke on David Senra's Founders: the AI reset, PDI prompting, engineers' veto, AI doom, open weights",
      zh: "解读 David Senra《Founders》DHH × Tobi Lütke：AI 洗牌、PDI 式 prompt、工程师的否决权、AI 末日论、开放权重"
    }
  },
  {
    id: "always-on-agents",
    image: "articles/always-on-agents/head.svg",
    title: { en: "Building always-on agents", zh: "常驻 agent 怎么搭" },
    path: "articles/always-on-agents/index.html",
    topic: "ai-agents",
    kind: "essay",
    date: "2026-12-12",
    note: {
      en: "Anthropic's “Building always-on agents”: inbox, timers, memory, permissions, outbox",
      zh: "解读 Anthropic《Building always-on agents》：收件箱、定时器、记忆、权限、发件箱"
    }
  },
  {
    id: "multiagent-engineering",
    image: "articles/multiagent-engineering/head.svg",
    title: { en: "Multi-agent engineering problems", zh: "多智能体的工程新难题" },
    path: "articles/multiagent-engineering/index.html",
    topic: "ai-agents",
    kind: "essay",
    date: "2026-12-12",
    note: {
      en: "Katelyn Lesse's essay: infrastructure, identity and access, security and isolation, monitoring and halting",
      zh: "解读 Katelyn Lesse 长文：基础设施、身份权限、安全隔离、监控熔断"
    }
  }
];

// Home-page sections / 首页分区, in display order. Use `key`, not `id` (id is reserved for articles).
// color: the section's accent on the home page
window.TOPICS = [
  {
    key: "ai-agents",
    name: { en: "Building with AI agents", zh: "AI Agent 工程" },
    blurb: { en: "What it takes once an agent leaves the demo: running, remembering, asking permission, staying safe.", zh: "agent 离开演示之后要面对什么：怎么运行、怎么记忆、怎么申请权限、怎么保证安全。" },
    color: "#8ea2ff"
  },
  {
    key: "ai-future",
    name: { en: "AI, work and the future", zh: "AI 与未来" },
    blurb: { en: "Builders and founders on what AI changes for work, companies and society, and what it doesn't.", zh: "建造者和创业者眼中，AI 改变了工作、公司和社会的什么，又没改变什么。" },
    color: "#ffd21f"
  },
  {
    key: "economy",
    name: { en: "Economy and trade", zh: "经济与贸易" },
    blurb: { en: "Exchange rates, exports, and the numbers behind the headlines.", zh: "汇率、出口，以及新闻标题背后的数字。" },
    color: "#ff7a59"
  },
  {
    key: "society",
    name: { en: "Society and culture", zh: "社会与文化" },
    blurb: { en: "How people live, work and spend their time, and the ideas they use to explain it.", zh: "人们怎么生活、工作、打发时间，以及他们用来解释这一切的说法。" },
    color: "#c39bff"
  }
];
