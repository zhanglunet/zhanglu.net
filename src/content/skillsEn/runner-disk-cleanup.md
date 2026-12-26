---
name: "runner-disk-cleanup"
description: |
  Diagnosis and cleanup for a self-hosted GitHub Actions runner whose disk is full or that shows as offline on GitHub. Typical symptoms: systemctl on the server says active while GitHub says offline, and journalctl shows "No space left on device". Also for routine checks of runner disk usage and for clearing mkdtemp directories left behind by CI tests. Triggers: runner offline, runner dropped off, disk full, no space left, no machine to run CI, self-hosted runner not picking up jobs.
source: local
featured: false
handwritten: false
synced_at: "2026-12-26"
---

This skill comes from the local `~/.claude/skills/runner-disk-cleanup/SKILL.md` and is synced automatically by `pnpm run sync:skills`.

## Description

Diagnosis and cleanup for a self-hosted GitHub Actions runner whose disk is full or that shows as offline on GitHub. Typical symptoms: systemctl on the server says active while GitHub says offline, and journalctl shows "No space left on device". Also for routine checks of runner disk usage and for clearing mkdtemp directories left behind by CI tests. Triggers: runner offline, runner dropped off, disk full, no space left, no machine to run CI, self-hosted runner not picking up jobs.
