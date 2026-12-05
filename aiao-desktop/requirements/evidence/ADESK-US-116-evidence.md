# ADESK-US-116 笔记编辑器回归

2026-12-05 的编辑器回归由 `note-editor.spec.ts` 验证旧笔记读取、格式序列化和独立撤销历史。正式构建的 `persistence.noteSurvivesReload` 检查正文焦点、静默自动存储、刷新后保留格式及冲突时创建副本。

[需求故事](../stories/desktop/ADESK-US-116-note-drafts.md#验收证据)
