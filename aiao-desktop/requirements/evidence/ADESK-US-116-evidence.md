# ADESK-US-116 笔记编辑器回归

2026-12-05 的编辑器回归由 `note-editor.spec.ts` 验证旧笔记读取、格式序列化和独立撤销历史。正式构建的 `persistence.noteSurvivesReload` 检查正文焦点、静默自动存储、表格四个方向加行加列、刷新后保留格式及冲突时创建副本。`a11y.notes.tableMenu` 验证表格菜单的名称、键盘操作与焦点恢复。

[需求故事](../stories/desktop/ADESK-US-116-note-drafts.md#验收证据)

2026-12-05，`da1932dd9` 的正式构建在空闲编辑区和键盘重试成功后均留下 1 个状态栏；预期为 0。`83ff84fe1` 恢复静默自动保存，保留写入中、未保存、失败提示和恢复操作。Chromium 零重试通过 `note-drafts`、`persistence`、`a11y`，覆盖表格加行/加列及刷新重开、真实 SQLite 写入失败与重试、跨页冲突与副本。构建、lint/typecheck、119 个备忘录及语言单测通过。[产物摘要和逐项红绿记录](2026-12-05/notes-and-language-remote-wheel-recheck.json)
