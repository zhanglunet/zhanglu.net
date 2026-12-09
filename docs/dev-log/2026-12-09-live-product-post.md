# 2026-12-09：活产品长文上站（/posts/live-product）

## 改了什么

- 新增 `src/pages/posts/live-product.mdx`：把微信公众号第八篇《活产品：会自己长大的软件》全文搬上站内（wechat-articles PR #14，分支 `docs/add-2026-12-09-live-product`，head `ba224473c87da0756d2e27936bec3e03fc6c9aa6`，取稿时已核对 head 未变；article.md SHA-256 与 metadata.yaml integrity 一致：`6d15614b…`）。
- 新增 `src/content/articles/live-product.md`：`source: blog`，`url` → `https://zhanglu.net/posts/live-product`。
- 图片：仅封面一张（正文无配图，已枚举确认），放 `public/posts/live-product/cover-magazine-16x9.jpg`，md5 `f70d25369f220959ff1b4d946c6be30e` 与微信资产一致；1280×720 JPEG。
- 正文与微信原稿逐字一致，只做了站内适配（沿用第六篇口径）：去掉 H1、首段钩子移到 frontmatter `lead`、作者行去掉、文末来源改成仓库链接（wechat-articles 归档目录）。微信链接全文 0 命中。

## 为什么

用户 2026-12-09 定新规矩：每篇微信文章正式发布之后，默认把原文发到 zhanglu.net（先合 PR 改状态，再上站）。第八篇已发布，按此执行。

## 验证

- `pnpm run build` 通过；202 页（第六篇时 201 页，+1）；`dist/posts/live-product/index.html` 已生成，封面在 `dist/posts/live-product/` 下；sitemap 与 /posts、/articles 列表都已收录本篇。
- 推送走 PAT 通道 Git Data API（建 blob → tree → commit → PATCH main ref），本地 `git reset --soft` 对齐新 head；线上 `curl --noproxy '*'` 核验。
- 推送 commit：`855a8befb2ad201c23f67883c75c283e4469753c`；合后 main head：`855a8befb2ad201c23f67883c75c283e4469753c`（base `c52305d`）。封面 blob SHA 与微信资产完全一致（`b4c57695cfa3befc470f7dba1726253908fb2908`）。

## 坑

- 本文字数实测约 4,440 字（CJK 4,250 + 英文词 190），不是 PR 正文写的约 7,400 字；readingTime 按实测取 11 分钟。
- lead 里有 ASCII 双引号（"更聪明的对话框"），YAML 双引号字符串内已转义为 `\"`；正文无裸尖括号、无 `{ }`、无反引号，MDX 两坑均未触发。
- 封面不是 PR 正文说的 PIL 占位图（深绿底 + 标题文字），已是正式图：玻璃砖 + 齿轮 + 生长的小树，无标题文字；图注只写"本文封面"，未断言 AI 生成。
- 英文版未同步：第六篇 project-kb 同样只有中文版（`src/pages/en/posts/` 无对应文件），本次沿用同一口径；按 AGENTS.md §16.3，en 补全前本应只推 branch，但本次任务明确要求按第六篇流程上 main。
