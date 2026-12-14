// Cross-article concept library / 跨文章概念库
// Register a concept here once it appears in more than one article.
//   id    : lowercase-hyphenated
//   name  : {en, zh}
//   rel   : {en, zh} how the articles relate (same phenomenon, two angles / problem and approach / …)
//   infer : true if the link is our inference and the originals don't connect the two (shown on the card)
//   note  : optional {en, zh} caveat or extra context
//   in    : where it appears
//           a: article id (matches articles.js)
//           anchor: data-a value on the term element in that article (<span class="t" data-a="…">)
//           k: the term's gloss key
//           say: {en, zh} how that article treats it — only what the original actually says
// Every link is checked by an agent that did not write it, against both originals, before it goes live.
// 2026-12-14 first check: 3 rewritten, 1 removed (prompt injection: the two articles were not talking about the same thing), 2 added.
window.CONCEPTS = [
  {
    id: "waiting",
    name: { en: "Mostly waiting", zh: "大部分时间在等" },
    rel: { en: "The same phenomenon, two angles", zh: "同一个现象，两个角度" },
    in: [
      { a: "multiagent-engineering", anchor: "a-wait", k: "wait",
        say: { en: "Infrastructure angle: agents are isolated, stateful, single-instance workloads that can sit idle for arbitrary stretches and spend much of their time waiting on tools, inference, other agents or people; Kubernetes was designed for stateless replicated apps or stable numbered sets of stateful pods, which is not this shape.",
               zh: "从基础设施看：agent 是隔离、有状态、单实例的负载，会任意长时间闲置，大量时间在等工具、等推理、等别的 agent、等人；K8s 是为无状态可复制的应用或固定数量的有状态 Pod 设计的，不合这种形态。" } },
      { a: "always-on-agents", anchor: "b-sleep", k: "sleep",
        say: { en: "Product-architecture angle: “always on” describes the user experience. Each run receives an event, does the work, saves what happened, and goes back to sleep.",
               zh: "从产品架构看：“一直在线”只是用户的感受。每次 run 收到事件、干完活、存好发生了什么，然后再睡下去。" } }
    ]
  },
  {
    id: "memory",
    name: { en: "Memory", zh: "记忆" },
    rel: { en: "The same component: an attack surface on one side, a necessity on the other", zh: "同一个组件：一边是攻击面，一边是必需品" },
    note: { en: "The always-on article notes that a managed memory store can be made read-only, which matters when the agent handles external content. That can be read as one way to limit poisoning — our inference; the original does not mention poisoning.",
            zh: "常驻 agent 文章提到，托管的记忆存储可以设为只读，在 agent 处理外部内容时很重要。这可以看作限制投毒的一种做法，但这是我们的推断，原文没有提投毒。" },
    in: [
      { a: "multiagent-engineering", anchor: "a-infect", k: "infect",
        say: { en: "Attack surface: injected instructions passed on by a compromised agent can end up in memory, where future agents may trust them.",
               zh: "攻击面：失守的 agent 传出的注入指令可能写进记忆，以后的 agent 会误信它。" } },
      { a: "always-on-agents", anchor: "b-memory", k: "memory",
        say: { en: "Necessity: runs are disjointed, and memory is what keeps them continuous.",
               zh: "必需品：每次 run 彼此断开，全靠记忆保持连续。" } }
    ]
  },
  {
    id: "human-approval",
    name: { en: "Human approval", zh: "人的批准" },
    rel: { en: "One poses the problem, the other offers an approach", zh: "一边提出问题，一边给出一种做法" },
    note: { en: "There is also a direct match: the multi-agent essay says auto-approval of tool calls helps but deeper permissioning is needed; the always-on article's permission policies check for dangerous actions and can defer a tool call to a person. Deferring answers “how to ask a person when needed”, not “how far a person's initial consent should reach over a weeks-long task”.",
            zh: "两篇还有一处直接对应：多智能体文章说工具调用的自动批准有帮助，但需要更深的权限体系；常驻 agent 文章的权限策略正是检查危险动作、并能把工具调用延迟给人决定。不过延迟调用解决的是“需要时怎么问人”，没有回答“几周的任务里，最初的同意该覆盖多大范围”。" },
    in: [
      { a: "multiagent-engineering", anchor: "a-consent", k: "consent",
        say: { en: "An open problem: if a system runs for weeks, how does a person meaningfully approve what their agent can do?",
               zh: "列为未解决的问题：系统连跑几周，人怎么有意义地批准 agent 能做什么。" } },
      { a: "always-on-agents", anchor: "b-defer", k: "defer",
        say: { en: "One approach: when a person must decide, the tool call is deferred, the run ends with the session saved mid-call, and the person's answer returns to the inbox as a new event that resumes the session.",
               zh: "给出一种做法：需要人拍板时延迟这个工具调用，本次 run 结束，会话保存在调用中途；人的回答作为新事件回到收件箱，恢复会话。" } }
    ]
  },
  {
    id: "credentials",
    name: { en: "Credentials in the agent's hands", zh: "agent 手里的凭证" },
    rel: { en: "The same risk surface, handled two ways", zh: "同一个风险面，两种处理" },
    in: [
      { a: "multiagent-engineering", anchor: "a-obo", k: "obo",
        say: { en: "Identity level: agents acting on behalf of a person use that person's identity and credentials, so it is hard to tell afterwards whether the agent or the person acted; authentication can borrow short-lived certs from microservices, while authorization remains wide open.",
               zh: "身份层面：agent 代表人工作时借用人的身份和凭证，事后难以分清是 agent 还是本人做的；认证可以借鉴微服务的短期证书，授权仍是开放问题。" } },
      { a: "always-on-agents", anchor: "b-proxy", k: "proxy",
        say: { en: "Deployment level: the agent sends requests without credentials; a proxy outside the agent's environment injects the real ones before forwarding.",
               zh: "部署层面：agent 发出的请求不带凭证，由 agent 环境之外的代理注入真实凭证再转发。" } }
    ]
  },
  {
    id: "isolation",
    name: { en: "Isolation", zh: "隔离" },
    rel: { en: "One principle: keep the agent's execution environment apart from everything else", zh: "同一个原则：把 agent 的执行环境和其他东西隔开" },
    in: [
      { a: "multiagent-engineering", anchor: "a-sandbox", k: "sandbox",
        say: { en: "Security angle: agents should take actions in strongly isolated sandboxes, limiting the blast radius when one is compromised.",
               zh: "安全角度：agent 执行动作时应使用强隔离的沙箱，限制一个 agent 失守后的爆炸半径。" } },
      { a: "always-on-agents", anchor: "b-managed", k: "managed",
        say: { en: "Reliability angle: the managed version keeps the harness, sandbox and session log separate, so a failed sandbox can be replaced and work resumes from the last log entry; the credential proxy also sits outside the agent's environment.",
               zh: "可靠性角度：托管版把 harness、沙箱和会话日志拆开，沙箱坏了可以换掉，从最后一条日志继续；凭证代理也放在 agent 的环境之外。" } }
    ]
  },
  {
    id: "kill-switch",
    name: { en: "Cutting off credentials", zh: "切断凭证" },
    rel: { en: "One states a need; the other's architecture happens to serve it", zh: "一边提出需求，一边的架构恰好能满足" },
    infer: true,
    note: { en: "Inference: with all credentials held in one proxy or vault, cutting them off has a single control point. Neither original connects the two.",
            zh: "推断：凭证集中放在一个代理或 Vault 里，切断凭证就有了单一的控制点。两篇原文都没有把这两件事联系起来。" },
    in: [
      { a: "multiagent-engineering", anchor: "a-kill", k: "kill",
        say: { en: "Need: kill switches that monitoring can trigger, which stop the whole system at once and cut off its credentials.",
               zh: "需求：监控能触发的总开关，一次停下整个系统并切断它的凭证。" } },
      { a: "always-on-agents", anchor: "b-proxy", k: "proxy",
        say: { en: "Architecture: all real credentials live in a proxy outside the agent's environment; the agent never holds them.",
               zh: "架构：所有真实凭证都在 agent 环境之外的代理里，agent 自己从不持有。" } }
    ]
  }
];
