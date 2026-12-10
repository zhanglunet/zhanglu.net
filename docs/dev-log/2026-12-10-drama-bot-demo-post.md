# 2026-12-10：短剧长文上站（/posts/drama-bot-demo）

## 改了什么

- 新增 `src/pages/posts/drama-bot-demo.mdx`：把微信公众号第五篇《群里一句话，12 集短剧就开拍了》全文搬上站内（wechat-articles PR #10，分支 `docs/add-2026-11-24-drama-bot-demo`，取稿 head `87a327da7b6d02f4c13e1c41abbec19d2489adc8`；article.md 实测 9,776 字节，SHA-256 与 PR #10 metadata.yaml integrity 一致）。
- 新增 `src/content/articles/drama-bot-demo.md`：`source: blog`，`url` → `https://zhanglu.net/posts/drama-bot-demo`。
- 图片：仅封面一张（正文 6 张图是微信内嵌图，站内不放，已逐一确认移除），放 `public/posts/drama-bot-demo/cover-magazine-16x9.jpg`，226,938 字节，md5 `65cbad6b8dd9f4a53ee5fc361d3bff0e`，与微信资产（wechat-articles 同名文件，blob `c1cd4f76e6b917198230bd0211ee3b202f468dd5`）一致。
- 正文与微信已发布版逐字一致，只做了站内适配（沿用第六、八篇口径）：去掉 H1、首段钩子移到 frontmatter `lead`、文末来源改成仓库链接（wechat-articles 归档目录）。微信链接全文 0 命中；video.anp.pub 两个链接保留（车间页与成片 mp4，2026-12-10 当天实测均通）。

## 为什么

用户 2026-12-09 定新规矩：每篇微信文章正式发布之后，默认把原文发到 zhanglu.net（先合 PR 改状态，再上站）。短剧篇已于 2026-12-10 在微信发布，按此执行。

## 验证

- `pnpm run build` 通过；203 页（第八篇时 202 页，+1）；`dist/posts/drama-bot-demo/index.html` 已生成（17,576 字节），封面在 `dist/posts/drama-bot-demo/` 下；sitemap 与 /posts、/articles 列表都已收录本篇。
- 推送走 PAT 通道 Git Data API（建 blob → tree → commit → PATCH main ref），本地 `git reset --soft` 对齐新 head；线上 `curl --noproxy '*'` 核验。
- 推送 commit：`ee7ac78e96a66f4b06b32bb65cc55085c9c832c7`；合后 main head：`ee7ac78e96a66f4b06b32bb65cc55085c9c832c7`（base `6d179bb1`）。封面 blob SHA 与微信资产完全一致（`c1cd4f76e6b917198230bd0211ee3b202f468dd5`）。

## 坑

- 本文实测约 2,544 字（CJK 2,492 + 英文词 52；正文 2,299 + lead 245），readingTime 按约 400 字/分钟取 6 分钟（第八篇 4,440 字取 11 分钟，同一口径）。
- 取稿版本是用户 2026-12-10 当天定的讲故事版：v1.0 回退（删状态说明）→ 删 §八（故事在 §七 结束）→ §七“正在跑”改软为“已经跑通的流水线”。站内版与该版逐字一致，不含 §八、无状态说明。
- 正文原有 6 张配图只在微信草稿里，站内不放；图 3  caption 里的成片 mp4 链接已保留为正文链接，车间页链接已挂在 §七“生产车间页”上。封面图注只写“本文封面”，未断言 AI 生成。
- 英文版未同步：第六、八篇同样只有中文版（`src/pages/en/posts/` 无对应文件），本次沿用同一口径；按 AGENTS.md §16.3，en 补全前本应只推 branch，但本次任务明确要求按第六、八篇流程上 main。
