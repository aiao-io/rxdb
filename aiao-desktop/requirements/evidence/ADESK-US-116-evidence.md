# ADESK-US-116 笔记编辑器回归

2026-12-05 的编辑器回归由 `note-editor.spec.ts` 验证旧笔记读取、格式序列化和独立撤销历史。正式构建的 `persistence.noteSurvivesReload` 检查正文焦点、静默自动存储、表格四个方向加行加列、刷新后保留格式及冲突时创建副本。`a11y.notes.tableMenu` 验证表格菜单的名称、键盘操作与焦点恢复。

[需求故事](../stories/desktop/ADESK-US-116-note-drafts.md#验收证据)
