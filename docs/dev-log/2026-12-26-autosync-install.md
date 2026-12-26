# 2026-12-26 自动同步时安装新依赖

## 目标

0.4.0 新增了直接依赖 `sharp`，但 `auto-sync-skills.sh` 拉取新版本后不装依赖，
Mac 上的定时同步会在构建这一步失败。让脚本自己把依赖补齐。

## 改动

- `scripts/auto-sync-skills.sh`：拉取（及脚本自更新重启）之后、同步之前跑 `pnpm install --frozen-lockfile`。
  每次都跑，不判断 lockfile 有没有变：没变时约 1 秒，还能补上以前漏装的。
  装失败只警告不停，免得挡住 skill 下架；能不能上线由构建决定。
- `AGENTS.md` §5.4.1、`CHANGELOG.md` 同步说明。

## 验证

在临时夹具里跑（本地裸仓库当 origin，假的 HOME），没有碰线上：

- 缺 `sharp` 时能装上；依赖没变时整个脚本约 1.4 秒；`package.json` 和 lockfile 都没被改。
- 改一个 skill 后真跑一次：同步、构建、推送都成功。
- 故意让安装失败：打印警告后继续，skill 下架照常构建并推送。
- `pnpm run build` 通过。

夹具跑在 Linux 上，macOS 上还没实际跑过。

## 踩坑

第一版只把 stdin 接到 `/dev/null`。pnpm 需要重建 `node_modules` 时会提问，读到空输入后**什么都不装却返回 0**，
脚本以为装好了。加 `--config.confirmModulesPurge=false` 后不再提问。

## 结论

合并后，Mac 上的下一次定时同步会自己拉到新脚本并立即用新版本执行（见 AGENTS.md §5.4.2 第 5 条）。
