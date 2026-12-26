# 2026-12-26 · skill 同步改为下架优先上线

## 目标

有 skill 缺英文版时整次同步会停，同一次里的下架也跟着推迟，内部 skill 会在公开站上多留一段时间。
改成下架先单独上线，其余改动照旧等人处理。

## 改动

- `scripts/auto-sync-skills.sh`：新增 `publish_takedowns`。中英不对齐或 `sync:skills` 报错时，先把下架
  （HEAD 里有、中英两侧都已删）单独推上线，再 exit 1。
- 下架在临时 git worktree 里构建和提交，验证的正是要上线的那份；工作区里没补完的 skill 和已暂存的改动不受影响。
- `AGENTS.md` §5.4.2 同步。

## 验证

临时仓库 + 临时 HOME + 本地 bare 远端，真实 `astro build`：

| 情形 | 结果 |
|---|---|
| 下架 + 新 skill 缺英文 | 只推下架两个文件，新 skill 留在工作区，exit 1；补英文后再跑，新 skill 正常上线 |
| 下架 + 某个 SKILL.md 缺 description | 下架照推，exit 1 |
| 只有新 skill 缺英文，没有下架 | 什么都不推，exit 1 |
| 下架后构建失败 | 不推，改动留到下次重试 |
| `--dry-run` | 只列出会下架哪些文件 |
| 当前不在 main 分支 | 不推，并说明原因 |
| 中英对齐的普通下架 | 走原流程，正常推送 |

各情形都没有带上别处已暂存的改动，临时 worktree 都已清理。`pnpm run build` 通过。没有在 Mac 上实跑。
