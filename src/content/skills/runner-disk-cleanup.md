---
name: "runner-disk-cleanup"
description: |
  自托管 GitHub Actions runner 磁盘满、runner 在 GitHub 上显示 offline 时的诊断与清理。典型症状：服务器上 systemctl 显示 active，GitHub 却是 offline；journalctl 里 No space left on device。也用于日常检查 runner 磁盘水位、清理 CI 测试残留的 mkdtemp 目录。触发词：runner offline、runner 掉线、磁盘满、no space left、CI 没机器跑、self-hosted runner 不接活。
source: local
featured: false
handwritten: false
synced_at: "2026-12-26"
---

本 skill 来源于本机 `~/.claude/skills/runner-disk-cleanup/SKILL.md`，由 `pnpm run sync:skills` 自动同步。

## 描述

自托管 GitHub Actions runner 磁盘满、runner 在 GitHub 上显示 offline 时的诊断与清理。典型症状：服务器上 systemctl 显示 active，GitHub 却是 offline；journalctl 里 No space left on device。也用于日常检查 runner 磁盘水位、清理 CI 测试残留的 mkdtemp 目录。触发词：runner offline、runner 掉线、磁盘满、no space left、CI 没机器跑、self-hosted runner 不接活。
