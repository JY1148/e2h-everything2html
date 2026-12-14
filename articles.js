// Article list / 文章清单. Newest first; the first one opens by default.
// id    : lowercase letters, digits, hyphens; appears in the URL as #id
// title : {en, zh} short tab title
// path  : relative path to the article HTML
// date  : publish date
// note  : {en, zh} one-line summary
window.ARTICLES = [
  {
    id: "dhh-tobi-ai-optimism",
    title: { en: "The case for AI optimism", zh: "AI 乐观的理由" },
    path: "articles/dhh-tobi-ai-optimism/index.html",
    date: "2026-12-13",
    note: {
      en: "DHH and Tobi Lütke on David Senra's Founders: the AI reset, PDI prompting, engineers' veto, AI doom, open weights",
      zh: "解读 David Senra《Founders》DHH × Tobi Lütke：AI 洗牌、PDI 式 prompt、工程师的否决权、AI 末日论、开放权重"
    }
  },
  {
    id: "always-on-agents",
    title: { en: "Building always-on agents", zh: "常驻 agent 怎么搭" },
    path: "articles/always-on-agents/index.html",
    date: "2026-12-12",
    note: {
      en: "Anthropic's “Building always-on agents”: inbox, timers, memory, permissions, outbox",
      zh: "解读 Anthropic《Building always-on agents》：收件箱、定时器、记忆、权限、发件箱"
    }
  },
  {
    id: "multiagent-engineering",
    title: { en: "Multi-agent engineering problems", zh: "多智能体的工程新难题" },
    path: "articles/multiagent-engineering/index.html",
    date: "2026-12-12",
    note: {
      en: "Katelyn Lesse's essay: infrastructure, identity and access, security and isolation, monitoring and halting",
      zh: "解读 Katelyn Lesse 长文：基础设施、身份权限、安全隔离、监控熔断"
    }
  }
];
