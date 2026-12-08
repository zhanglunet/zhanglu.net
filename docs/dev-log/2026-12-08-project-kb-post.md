# 2026-12-08：知识库长文上站（/posts/project-kb）

## 改了什么

- 新增 `src/pages/posts/project-kb.mdx`：把已在微信公众号发布的《别再往知识库里倒文档了》全文搬上站内，不再只留一个链到微信原文的卡片。
- 新增 `src/content/articles/project-kb.md`：`source: blog`，`url` → `https://zhanglu.net/posts/project-kb`（AGENTS.md §5.2：同一篇内容既在公众号也在原始博客发了，优先用博客 URL；站内长文是合法的"原始出处"）。
- 图片：3 张信息图 + 封面放 `public/posts/project-kb/`，正文用绝对路径引用；封面同时进 frontmatter `image`（og 图）。
- 正文与已发布版逐字一致，只做了三处站内适配：去掉 H1（Post 布局自己渲染标题）、首段钩子（"先说最扎心的一句……"）移到 frontmatter `lead`、作者行去掉（布局渲染 meta）、文末来源改成仓库链接（req-code-kb 与 mba 链成链接，3.9 万字浓缩出处保留）。微信链接全文 0 命中。

## 为什么

用户 2026-12-08 要求：已发布的稿子要在 zhanglu.net 有独立网页，能被搜索引擎索引，不要引用微信公众号链接。/posts 已有 sitemap（@astrojs/sitemap 自动收录）与 robots 全开，符合要求。

## 验证

- `pnpm run build` 通过；201 页；`dist/posts/project-kb/index.html` 已生成，3 张图与封面都在 `dist/posts/project-kb/` 下；sitemap 与 /posts、/articles 列表都已收录本篇。
- 发布前先把本地落后 main 的工作区同步了：本地 HEAD 972f981，origin/main 已到 0b23591（八轮调优长文是另一台机器推的）；本地未提交的 hackathon-tuning.mdx、public/posts/、卡片改动与 dev-log 经逐字节比对与远端完全一致，先备份到 /tmp/zhanglu-backup-20261208/ 再清掉，快进到 0b23591，未丢东西。

## 坑

- 本机原来没有 pnpm，按 dev-log 装了 `pnpm@9.15.0`（`npm i -g pnpm@9.15.0`）；仓库锁定 Node 22，本机 Node v24，构建仍通过。
