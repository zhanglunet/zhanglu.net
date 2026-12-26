# 2026-12-26 · 检查不过就不上线

## 目标

自动检查（#7）和 Cloudflare 部署并行，直接推 `main`（Mac 上的 skill 同步就是）出错也会上线。改成拦住。

## 改动

- `package.json`：`build` 改为 中英对齐 → `astro build` → 死链。Cloudflare 的构建命令就是 `pnpm run build`，后台不用改。
- `scripts/check-links.mjs`：加 `--deploy`，指向不存在的 skill 的死链只提醒。否则别处留一个旧链接就会挡住下架，
  不该公开的 skill 会继续挂在站上，和 #6「下架优先」冲突。GitHub 上的检查不带这个参数，仍然报错。
- `ci.yml`：构建那步直接调 `astro build`，三项继续分开报。
- `AGENTS.md` §5.4.2 / §7 / §7.1 同步。

## 验证

在副本里跑 `pnpm run build`：正常通过；缺英文页失败；普通死链失败；下架 `zhanglu` skill 而 `/agents` 仍链着它时
通过并提醒，同样的产物在 GitHub 模式下报错。

## 踩坑

几份副本软链到同一个 `node_modules` 并行构建，会共用 `node_modules/.astro/data-store.json`，删掉的内容又冒出来，
测试假通过。要并行就各用各的缓存目录。

## 影响

缺英文页的分支不再生成 Cloudflare 预览。只有中文的站内长文不受影响。
