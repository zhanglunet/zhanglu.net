# Changelog

本文件记录 [zhanglu.net](https://zhanglu.net) 站点的版本更新，采用 [Keep a Changelog](https://keepachangelog.com/zh-CN/) 风格，遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

> 版本号说明：本文件记的是**站点**版本（`package.json`）。CLI 是独立发布的 npm 包，
> 版本号在 `cli/package.json`，与站点版本不同步。

## [未发布]

- **接口能读长文全文**：新增 `/api/posts.json` 和 `/api/posts/{slug}.json`，中英两套。`/api/articles.json` 增加 `body_url`，搜索也覆盖长文正文。
- CLI 0.3.0：`list posts`、`get post <slug> --md`；`get article <slug> --md` 能取到站内长文和周报的正文。
- 新增 4 个 Skill：`browser-skill`、`lark-sheets`、`lark-workflow-standup-report`、`runner-disk-cleanup`，中英双语。
- 更新 8 个 Skill 的介绍：`ego-browser`、`lark-apps`、`lark-base`、`lark-contact`、`lark-doc`、`lark-drive`、`lark-im`、`lark-vc`。
- Skill 自动同步拉取新版本后会自动安装新依赖，网站加依赖时不再因此停下。

## [0.4.0] - 2026-12-26

内容翻了几倍，上线前多了一道自动检查，并修掉 skill 自动同步的几起事故。

规模（v0.3.0 → v0.4.0）：页面 107 → **213**，项目 8 → **16**，文章索引 5 → **17**，站内长文 2 → **12**，
周报 1 → **16**，Skill 30 → **48**，JSON 文件 96 → **178**。

### 新增

- **8 个项目**：SiliconForge、大表哥、AI 成果访谈、BRAIN 雷达、模力自由港、OpenWorker 中文站、
  飞书迁移助手 Feishu Move、智坊 Enterprise Agent Studio。
- **10 篇站内长文**，中英双语。长文改用 MDX 写，`/posts` 列表自动从文章索引生成。
- **15 篇公开周报**，从 2026-W30 到 W51（中间有几周没发）。
- **趋势雷达**（<https://trend.zhanglu.net>）进导航，配套方法论文章和 `trend-workflow` skill。
- **`/how-it-works`** 站点架构说明，**`/npm`** CLI 说明页，均为双语。
- **每个页面都有分享图**：项目页和对应长文用项目截图，周报有专属图，其余页面用首页图，英文页用英文图。
  此前大多数页面分享出去没有图，周报显示的是 C-suite 的图。
- **`/api/skills/{slug}.json` 增加 `skill_md`**：完整的 `SKILL.md`，可以直接保存安装。中英两套都有。
- **自动检查**：每次推送都查构建、中英对齐和站内死链；任何一项不过就不上线，线上保持上一版。
- `sync-skills.mjs` 增加 `EXCLUDE` 名单，内部 skill 不会同步到公开站。

### 修复

- **英文访客打开只有中文版的长文会跳到 404**。现在留在中文页，4 篇缺英文版的长文也已补齐。
- **代码块几乎看不见**：18 个页面的深灰字压在近黑底上，换了高对比度配色。
- **skill 自动同步**：
  - 会误删读取失败但仍存在的 skill。现在只要源目录还在就不删。
  - 下架时英文侧的删除不提交，只有新增时被当成无变化。
  - 缺英文版也照样上线。现在会停下，但下架的 skill 仍会先单独上线。
  - 误同步到公开站的内部 skill 已下线。
- 知识库长文中文图里 28.6% 的出处标错，改为 Lulla 等人。
- 个人简介接口的头像指向不存在的图片，改为 `null`。
- 「30 多个 Skill」「16 个自动同步 + 14 个手写」等过时数字：前者不再写死，后者改为构建时计算。
- 文档和页面里指向已删除 `mba` skill 的示例换成 `boss`；`llms.txt` 和 `/agents` 写明安装 skill 要用 `skill_md`。

### CLI

- `zhanglu-net@0.2.1`：帮助里的示例不再指向已删除的 skill；README 补上周报命令。单独发布到 npm。

## [0.3.0] - 2026-07-25

站点最大的一次改动：**全站中英双语**，外加把 agent 接入层补成双语、CLI 正式发到 npm。

### 新增

- **全站英文版**（`/en/` 子路径，53 页）—— 中文默认在根路径，英文在 `/en/`。
  - 浏览器**首访按语言自适应**跳转；页头「中 / EN」手动切换并**记住选择**（之后以选择为准）。
  - 每个集合有平行 `*En` 版（projects / articles / presentations / skills / weekly），zh 集合零改动。
  - SEO：`<html lang>`、`hreflang`（zh-CN / en / x-default）、`og:locale`、分语言 RSS（`/en/rss.xml`）、sitemap i18n。
  - UI 文案进 `src/i18n/ui.ts` 字典；helpers 在 `src/i18n/utils.ts`。
- **C-suite 决策智能体专题**（`/c-suite`）—— Boss（CEO）· MBA Brand（CMO）· OAF（CFO）三件套定位「为 AI 原生组织而设计」，含
  三个席位介绍、共同方法论、[设计思想长文](https://zhanglu.net/posts/c-suite-design)、
  [品牌页](https://zhanglu.net/c-suite/brand)（logo「三弧一点，一枚印」四变体）与 OG 分享图。
- **本站 logo「一条路，一个句点」** + [品牌页 `/brand`](https://zhanglu.net/brand)（四变体 + 新 favicon），
  首页 hero 换成带绘制动画的标识版式，配首页 OG 分享图。
- **第二大脑**（<https://aip.cab>）项目。
- **往期作品 · tui3.com** 网站存档项目（archived），首页加 5 个子站截图画廊。
- **公开周报**（`/weekly`）—— 新增 `weekly` 集合 + 索引 + 单页，首篇 2026-W29 脱敏版。
- **全项目网站截图封面** —— `projects` 的 `cover` 字段现在会渲染（卡片顶部 banner + 详情页）。
- **项目人群标注** —— `projects` schema 加 `persona`，卡片 / 详情页显示朱砂徽章「为 CEO/CMO/CFO 设计」。
- **Agent 接入层双语化**：`/en/api/*` 一整套英文端点（读 `*En` 集合），响应带 `lang` 字段，
  `/api/index.json` 加 `languages` 交叉链接；新增 `/en/llms.txt`。
- **`/api/weekly.json` + `/api/weekly/{slug}.json`**（zh/en 各一对），weekly 同时进 `/api/search.json` 语料。
- **`zhanglu-net` CLI 发布到 npm**（`0.2.0`）—— `npx zhanglu-net <cmd>` 对任何人可用；
  新增 `--lang zh|en`、`list/get presentations`、`list/get weekly`、真正分命令的 `help <command>`。
- **真 404** —— 新增双语 `src/pages/404.astro`。此前不存在的路径返回 `200` + 中文首页，
  agent 无法用状态码判断端点是否存在；现在返回 `404`。
- **`public/_headers`** —— 显式声明 `/api/*` 与 `/en/api/*` 的 `Access-Control-Allow-Origin: *`
  （静态构建下端点代码里设的响应头不落盘，CORS 实际由托管层决定，不该依赖未声明的默认值）。
- **`Content-Signal`**（`public/robots.txt`）—— `search=yes, ai-input=yes, ai-train=no`：
  欢迎索引、欢迎 agent 实时读取引用，不同意用于模型训练。含 Content Signals Policy 标准前言。
- **开发纪律与过程记录**（`AGENTS.md` §15 + `docs/dev-log/`）—— 采纳 Superpowers 内核的原生版：
  计划 → 改 → **验证** → 过程记录；并回溯补写了 07-18→07-25 共 12 条 dev-log。

### 变更

- 首页标语改为「用 Harness + Loop 把复杂判断变成可追溯的流水线」（同步 `about.json` / `llms.txt` / OG 图）。
- **手机阅读优化** —— 导航改单行横滑；修 390px 视口下三处横向溢出（grid 隐式轨道 + `<pre>`、
  长英文 token 不断行、导航换行）；`.prose-zh` 表格 ≤640px 整表横滑。
- **端点字段收敛到 `src/lib/api.ts` 单一定义** —— 原来 10 个端点各自内联字段形状，已经漂过一次
  （列表有 `loc/persona/cover`、详情没有）。现在 zh / en 共用同一份 builder，加字段只改一处。
- `/agents` 与 `/en/agents` 补 `presentations` / `weekly` 端点、双语说明、`--lang`；
  **CLI 行数改为 build 时 `readFileSync` 数出来**（此前文案写死「270 行」，实际早已不是）。
- `docs/agent-cli/design.md` 中「❌ 不做 i18n 端点」的决策标记为**已推翻**（前提「站点单语 zh-CN」不再成立）。

### 修复

- `/en/agents` 端点表原本指向 `/api/*`（中文 payload）却在页面上承诺英文样例（`"name": "Zhang Lu"`）
  —— 现指向 `/en/api/*`，实际返回英文。
- 英文搜索此前几乎必然 0 命中（`/api/search.json` 只含中文语料）—— 现在 `/en/api/search.json` 含英文正文。
- `/api/projects/{slug}.json` 补回列表里有、详情里缺的 `loc` / `persona` / `cover`。
- CLI：`| head` 触发未捕获 EPIPE 打一屏堆栈（对主要在管道里调用的 CLI 是硬伤）；
  版本号两处硬编码会漂（改为运行时读 `package.json`）；`--limit abc` / `--source` 用错类型等
  非法用法此前静默返回空 = 假成功，现在一律明确报错 + exit 1。
- 移除 README / skill 描述里「CDN cache 友好」的错误说法（端点实际响应头是
  `cache-control: public, max-age=0, must-revalidate`，`cf-cache-status: DYNAMIC`，边缘并未缓存）。

### 已知限制

- 项目卡片上的**网站截图仍是中文**（三个产品本身是中文界面），`articles` 的外链同样指向中文原文
  —— 英文版翻的是站内文案与正文，不是被链接的外部原文。
- `/en/brand` 刻意保留「张路 / 路」二字：整个 logo 概念就是解释名字里的「路」= road。

## [0.2.0] - 2026-07-18

### 新增

- **Boss 项目**（<https://bossagent.cc>）—— 领导者决策智能体：1 锚点心证 + N 维度评委独立合议、必答反方，产出可引用 / 可打分 / 可证伪的判断报告，带 30/90/365 天归因校验。
- **OAF 项目**（<https://oaf.world>）—— 卫星互联网决策 Agent + 美/A/港三市场 AI 投研工作台，工程铁律「数字来自工具、叙事由大模型、缺数留白不编造」。
- **AI 愿景论坛 · 上海回顾**（<https://agentic-ai-shanghai-2026.pages.dev>）—— 2026 AI 愿景论坛（上海站）非官方回顾站：知识星图（99 实体 / 288 边）+ 30 场智能纪要 + 100+ 词条知识库 + 131 张幻灯片。
- **展示区**新增 Boss handbook、OAF slides 两张卡片。
- **全项目源码行数标注**：`projects` schema 加可选 `loc` 字段，卡片 + 详情页 + `/api/projects.json` 显示 `≈ N 行代码`（cloc 统计，排除文档 / 数据 / 生成物）。

### 变更

- 刷新 **mbabrand** 最近进展：v0.5 品牌 + 创始人 + 产业 + 组合关系宇宙、Brand Watch 舆情监控、全维度知识星图、mba-mcp-server（16 工具）等；补开源仓库链接。
- 精选项目排序调整为 mbabrand → boss → oaf → qiji-roadshow → qcc → shanghai（order 1–6）；展示排序 mbabrand → boss → oaf → openagent（order 1–4）。
- 刷新 `about.json` bio / tags、`public/llms.txt` 首段、`AGENTS.md` 内容快照与 schema 文档。

### 源码行数（cloc 统计，截至发布日）

| 项目 | 行数 | 主要构成 |
|---|---|---|
| boss | 87,943 | Python 50.9k · HTML 33.1k |
| oaf | 83,831 | HTML 42.8k · Python 40.5k |
| mbabrand | 22,311 | HTML 7.7k · TS 6.9k · Python 6.9k |
| shanghai | 6,376 | HTML 5.8k · JS · CSS |
| qcc-agent | 1,874 | HTML 1.2k · Python · TS |

> qiji-roadshow-2026 是 demo-day-dossier skill 生成的静态站，无独立代码仓库，故不标注。

## [0.1.0] - 2026-06

初始站点：个人主页、项目 / 文章 / 展示 / Skills 索引、Agent CLI 接口（`/api/*.json` + `npx zhanglu-net`）、RSS / sitemap / llms.txt。
