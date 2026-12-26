#!/usr/bin/env bash
#
# 自动同步本机 Claude Skills 到 zhanglu.net 并上线。
#
# 为什么需要它：sync-skills.mjs 读的是 ~/.claude/skills/，只存在于你的 Mac 上。
# CF Pages 构建机没有这个目录，所以站上的 /skills 不会自动更新 ——
# 必须在本机跑一次同步再推。这个脚本把「同步 → 校验 → 构建 → 提交 → 推送」串起来，
# 配合 launchd 就能定时自动跑（安装方法见 AGENTS.md §5.4）。
#
# 安全设计：
#   - 只有 skills/ 或 skillsEn/ 真的有改动才提交（含新增、删除），否则安静退出（不会产生空提交）
#   - 构建不过就中止，绝不推坏的 commit 上线
#   - 下架优先：同步出错或中英不对齐时整次会停，但下架的 skill 仍单独构建、单独上线
#   - 用 --ff-only 拉取，遇到分叉就停下来让人处理，不会自动 merge 出乱子
#   - 拉取后自动安装新依赖（--frozen-lockfile，不改 lockfile）
#   - 只提交 src/content/skills/ 和 src/content/skillsEn/，不会把你工作区里其它半成品一起提交
#
# 手动跑：bash scripts/auto-sync-skills.sh
# 只看会发生什么：bash scripts/auto-sync-skills.sh --dry-run

set -euo pipefail

REPO="${ZHANGLU_REPO:-$HOME/zhanglu}"
DRY_RUN=0
[[ "${1:-}" == "--dry-run" ]] && DRY_RUN=1

log() { printf '%s  %s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$*"; }

cd "$REPO" || { log "❌ 找不到仓库：$REPO（可用 ZHANGLU_REPO 环境变量指定）"; exit 1; }

# Homebrew / nvm 装的 node 在 launchd 的最小 PATH 里找不到，显式补上
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
command -v node >/dev/null || { log "❌ PATH 里没有 node"; exit 1; }
command -v pnpm >/dev/null || { log "❌ PATH 里没有 pnpm"; exit 1; }

log "▶ 开始同步 skills"

SELF="$REPO/scripts/auto-sync-skills.sh"
self_sum() { command md5sum "$SELF" 2>/dev/null | awk '{print $1}' || command md5 -q "$SELF" 2>/dev/null; }
BEFORE=$(self_sum)

# 1) 拉到最新，避免和远端分叉
git fetch --quiet origin main
if ! git merge --ff-only origin/main --quiet 2>/dev/null; then
  log "⚠️ 本地与 origin/main 分叉，先人工处理再跑（本次中止）"
  exit 1
fi

# 1.5) ⚠️ 上面那个 merge 可能把**这个脚本自己**换掉。
# bash 是按字节偏移增量读脚本的：文件在执行途中被替换，后续读取会落到新文件的
# 错误位置上 —— 轻则跑到别的分支，重则语法碎掉。2026-07-28 那次就是这样：
# 07-27 加的「中英不对齐就 exit 1」明明已经在树里，那一跑却照样 push 了一个
# zh=42 / en=41 的状态上线（ego-browser 没有英文版）。
# 所以：检测到自身变化就用新版本重新 exec，且只 exec 一次防打转。
if [[ "${ZHANGLU_REEXEC:-0}" != "1" && "$(self_sum)" != "$BEFORE" ]]; then
  log "↻ 拉取更新了本脚本，用新版本重新执行"
  ZHANGLU_REEXEC=1 exec bash "$SELF" "$@"
fi

# 1.6) 上面的 merge 也可能带来新依赖，不装的话后面的构建会失败（0.4.0 新增 sharp 时就是这样）。
# 每次都跑：依赖没变时几秒就结束，还能补上以前漏装的。--frozen-lockfile 保证不改 lockfile。
# 装失败不在这里停：旧依赖也许仍能构建，别因此挡住下架；能不能上线由后面的构建决定。
# confirmModulesPurge=false：pnpm 需要重建 node_modules 时会先提问，无人应答时它什么都不装却返回 0。
if ! pnpm install --frozen-lockfile --config.confirmModulesPurge=false > /tmp/zhanglu-autosync-install.log 2>&1 < /dev/null; then
  log "⚠️ 依赖安装失败，先用现有依赖继续（日志：/tmp/zhanglu-autosync-install.log）"
  tail -20 /tmp/zhanglu-autosync-install.log
fi

# 2) 同步（--prune 会删掉本机已经不存在的 skill；不想删就去掉这个 flag）
# 个别 skill 出错时它会返回非 0；先记下来，等下架处理完再停。
SYNC_RC=0
pnpm run sync:skills -- --prune || SYNC_RC=$?

# 3) 有改动才继续
# 必须中英两侧一起看、一起提交：sync 下架 skill 时会同时删 zh 和 en，只提交 zh 的话
# 英文页和 /en/api 会继续留在公开站上。
# 也不能用 git diff 判断：它看不到未跟踪的新文件，「只有新增」会被当成无变化。
SKILL_DIRS=(src/content/skills src/content/skillsEn)
CHANGES=$(git status --porcelain --untracked-files=all -- "${SKILL_DIRS[@]}")
if [[ -z "$CHANGES" ]]; then
  if [[ "$SYNC_RC" != "0" ]]; then
    log "❌ 同步出错（见上面输出），没有可提交的改动"
    exit 1
  fi
  log "✓ 无变化，退出"
  exit 0
fi

CHANGED=$(printf '%s\n' "$CHANGES" | wc -l | tr -d ' ')
log "检测到 ${CHANGED} 个 skill 文件变化"

# 只把下架推上线，其余改动留在工作区。整次同步被拦下时用。
# 下架 = HEAD 里有、工作区中英两侧都已不存在的 slug；只少一侧的是没对齐，不算。
# 在临时 worktree 里构建和提交：验证的就是要上线的那份，不受没补完的 skill 影响。
publish_takedowns() {
  local f slug tmp paths=()
  while IFS= read -r f; do
    [[ "$f" == *.md ]] || continue
    slug=$(basename "$f" .md)
    [[ -e "src/content/skills/$slug.md" || -e "src/content/skillsEn/$slug.md" ]] || paths+=("$f")
  done < <(git -c core.quotepath=false diff --name-only --no-renames --diff-filter=D HEAD -- "${SKILL_DIRS[@]}")
  [[ ${#paths[@]} -gt 0 ]] || return 0

  log "▶ 先单独上线下架（${#paths[@]} 个文件）："
  printf '   %s\n' "${paths[@]}"
  if [[ "$DRY_RUN" == "1" ]]; then
    log "[dry-run] 不构建不提交"
    return 0
  fi
  if [[ "$(git symbolic-ref --short -q HEAD)" != "main" ]]; then
    log "❌ 当前不在 main 分支，下架没有上线"
    return 1
  fi

  tmp=$(mktemp -d)
  # 路径现在就展开：函数返回后 tmp 就没了
  trap "git worktree remove --force '$tmp/site' >/dev/null 2>&1 || true; rm -rf '$tmp'" EXIT
  git worktree add --quiet --detach "$tmp/site" HEAD || return 1
  ln -s "$REPO/node_modules" "$tmp/site/node_modules" || return 1
  git -C "$tmp/site" rm --quiet -- "${paths[@]}" || return 1
  if ! (cd "$tmp/site" && pnpm run build) > /tmp/zhanglu-autosync-build.log 2>&1; then
    log "❌ 构建失败，下架没有上线（日志：/tmp/zhanglu-autosync-build.log）"
    tail -20 /tmp/zhanglu-autosync-build.log
    return 1
  fi
  git -C "$tmp/site" commit -q -m "chore: 下架 skill（${#paths[@]} 个文件）

由 scripts/auto-sync-skills.sh 自动执行。" || return 1
  git -C "$tmp/site" push --quiet origin HEAD:main || { log "❌ 推送失败，下架没有上线"; return 1; }
  log "✅ 下架已推送，CF Pages 1–2 分钟后生效"
  git merge --ff-only --quiet "$(git -C "$tmp/site" rev-parse HEAD)" || log "⚠️ 本地 main 没跟上，下次运行会自动拉取"
}

# 中英对齐：sync 只写中文侧，新 skill 的英文版要人工补。
# 这里**硬停**而不是只警告 —— 2026-07-26/27 两次自动同步只 log 了一行警告就照样推上线，
# 结果 zh 从 30 涨到 57、en 还是 30，/en/skills 静默少了 27 条，构建也不会失败。
# 宁可让定时任务停下来等人补翻译，也别再推一次半边的内容上线。
# 按文件名比而不是比数量：zh 缺 A、en 多 B 时数量相等，但其实没对齐。
slugs() { find "$1" -maxdepth 1 -name '*.md' -exec basename {} .md \; | LC_ALL=C sort; }
ZH_ONLY=$(LC_ALL=C comm -23 <(slugs src/content/skills) <(slugs src/content/skillsEn) | xargs)
EN_ONLY=$(LC_ALL=C comm -13 <(slugs src/content/skills) <(slugs src/content/skillsEn) | xargs)
if [[ "$SYNC_RC" != "0" || -n "$ZH_ONLY$EN_ONLY" ]]; then
  publish_takedowns || true
  log "❌ 其余改动本次不推送。"
  [[ "$SYNC_RC" == "0" ]] || log "   同步出错，见上面 sync-skills 的输出"
  [[ -z "$ZH_ONLY" ]] || log "   缺英文版：$ZH_ONLY（补 src/content/skillsEn/<slug>.md）"
  [[ -z "$EN_ONLY" ]] || log "   英文版多出：$EN_ONLY（中文侧已无，确认后删掉）"
  log "   处理完再跑一次即可。已同步的改动留在工作区。"
  exit 1
fi

if [[ "$DRY_RUN" == "1" ]]; then
  log "[dry-run] 到此为止，不构建不提交"
  printf '%s\n' "$CHANGES"
  exit 0
fi

# 4) 构建必须过（AGENTS §15：没验证 = 没完成）
log "▶ pnpm build"
if ! pnpm run build > /tmp/zhanglu-autosync-build.log 2>&1; then
  log "❌ 构建失败，已中止（日志：/tmp/zhanglu-autosync-build.log）"
  tail -20 /tmp/zhanglu-autosync-build.log
  exit 1
fi
log "✓ 构建通过"

# 5) 提交并推送（只提交中英两个 skills 目录；commit 也带路径，免得捎上别处已暂存的改动）
git add -A -- "${SKILL_DIRS[@]}"
git commit -q -m "$(cat <<EOF
chore: 同步本机 Claude Skills（${CHANGED} 个文件）

由 scripts/auto-sync-skills.sh 自动执行。
EOF
)" -- "${SKILL_DIRS[@]}"
git push --quiet origin main
log "✅ 已推送，CF Pages 1–2 分钟后上线"
