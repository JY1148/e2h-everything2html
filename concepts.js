// 跨文章概念库：一个概念出现在多篇文章里时，在这里登记一次。
// 每个概念：
//   id    : 英文小写加连字符
//   name  : 概念名
//   rel   : 两篇之间是什么关系（同一现象两个角度 / 问题与解法 / …）
//   infer : true 表示这条关联是我们的推断，原文没有直接把两者联系起来（卡片上会标出）
//   note  : 可选，一句补充或保留意见
//   in    : 每篇文章里的位置
//           a: 文章 id（与 articles.js 一致）
//           anchor: 该文章里术语元素的 id（<span class="t" id="…">）
//           k: 该术语的 gloss key
//           say: 这篇文章从什么角度讲它（一句话，忠于原文）
// 每条关联上线前，都由一个没参与写作的 agent 对照两篇原文逐句核对。
// 2026-12-14 第一次核对：改写 3 条、删 1 条（提示注入：两篇讲的不是同一回事）、新增 2 条。
window.CONCEPTS = [
  {
    id: "waiting",
    name: "大部分时间在等",
    rel: "同一个现象，两个角度",
    in: [
      { a: "multiagent-engineering", anchor: "a-wait", k: "wait",
        say: "从基础设施看：agent 是隔离、有状态、单实例的负载，会任意长时间闲置，大量时间在等工具、等推理、等别的 agent、等人；K8s 是为无状态可复制的应用或固定数量的有状态 Pod 设计的，不合这种形态。" },
      { a: "always-on-agents", anchor: "b-sleep", k: "sleep",
        say: "从产品架构看：“一直在线”只是用户的感受。每次 run 收到事件、干完活、存好发生了什么，然后再睡下去。" }
    ]
  },
  {
    id: "memory",
    name: "记忆",
    rel: "同一个组件：一边是攻击面，一边是必需品",
    note: "常驻 agent 文章提到，托管的记忆存储可以设为只读，在 agent 处理外部内容时很重要。这可以看作限制投毒的一种做法，但这是我们的推断，原文没有提投毒。",
    in: [
      { a: "multiagent-engineering", anchor: "a-infect", k: "infect",
        say: "攻击面：失守的 agent 传出的注入指令可能写进记忆，以后的 agent 会误信它。" },
      { a: "always-on-agents", anchor: "b-memory", k: "memory",
        say: "必需品：每次 run 彼此断开，全靠记忆保持连续。" }
    ]
  },
  {
    id: "human-approval",
    name: "人的批准",
    rel: "一边提出问题，一边给出一种做法",
    note: "两篇还有一处直接对应：多智能体文章说工具调用的自动批准有帮助，但需要更深的权限体系；常驻 agent 文章的权限策略正是检查危险动作、并能把工具调用延迟给人决定。不过延迟调用解决的是“需要时怎么问人”，没有回答“几周的任务里，最初的同意该覆盖多大范围”。",
    in: [
      { a: "multiagent-engineering", anchor: "a-consent", k: "consent",
        say: "列为未解决的问题：系统连跑几周，人怎么有意义地批准 agent 能做什么。" },
      { a: "always-on-agents", anchor: "b-defer", k: "defer",
        say: "给出一种做法：需要人拍板时延迟这个工具调用，本次 run 结束，会话保存在调用中途；人的回答作为新事件回到收件箱，恢复会话。" }
    ]
  },
  {
    id: "credentials",
    name: "agent 手里的凭证",
    rel: "同一个风险面，两种处理",
    in: [
      { a: "multiagent-engineering", anchor: "a-obo", k: "obo",
        say: "身份层面：agent 代表人工作时借用人的身份和凭证，事后难以分清是 agent 还是本人做的；认证可以借鉴微服务的短期证书，授权仍是开放问题。" },
      { a: "always-on-agents", anchor: "b-proxy", k: "proxy",
        say: "部署层面：agent 发出的请求不带凭证，由 agent 环境之外的代理注入真实凭证再转发。" }
    ]
  },
  {
    id: "isolation",
    name: "隔离",
    rel: "同一个原则：把 agent 的执行环境和其他东西隔开",
    in: [
      { a: "multiagent-engineering", anchor: "a-sandbox", k: "sandbox",
        say: "安全角度：agent 执行动作时应使用强隔离的沙箱，限制一个 agent 失守后的爆炸半径。" },
      { a: "always-on-agents", anchor: "b-managed", k: "managed",
        say: "可靠性角度：托管版把 harness、沙箱和会话日志拆开，沙箱坏了可以换掉，从最后一条日志继续；凭证代理也放在 agent 的环境之外。" }
    ]
  },
  {
    id: "kill-switch",
    name: "切断凭证",
    rel: "一边提出需求，一边的架构恰好能满足",
    infer: true,
    note: "推断：凭证集中放在一个代理或 Vault 里，切断凭证就有了单一的控制点。两篇原文都没有把这两件事联系起来。",
    in: [
      { a: "multiagent-engineering", anchor: "a-kill", k: "kill",
        say: "需求：监控能触发的总开关，一次停下整个系统并切断它的凭证。" },
      { a: "always-on-agents", anchor: "b-proxy", k: "proxy",
        say: "架构：所有真实凭证都在 agent 环境之外的代理里，agent 自己从不持有。" }
    ]
  }
];
