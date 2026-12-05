---
id: ADESK-US-124
title: Freeform 笔迹保存与失败保护
status: Done
priority: Medium
epic: ADESK-EPIC-002
created: 2026-11-18
updated: 2026-12-05
tags: [desktop, freeform, data]
dependsOn: [ADESK-US-106]
capabilities: []
---

# Freeform 笔迹保存与失败保护

作为记录想法的用户，我希望在 Freeform 画板上画线、清空并在本地保存；本地写入失败时，我要看到明确提示，笔迹保持可见并能在存储恢复后重试。

## 范围边界

### In Scope

- 使用 Plait Angular 画板渲染点阵画布，接入 Drawnix 手绘插件，提供看板侧栏、插入工具、缩放和网格开关。
- 首次打开时将 `desktop$freeform_stroke` 的笔迹迁入默认画板。迁入和移除旧行在同一事务中完成。
- 在 `desktop$freeform_board` 保存画板对象。写入失败时保留画布内容，并允许用户重试。
- 清空需要确认，画布在写入空快照成功后才移除原有对象。

### Out of Scope

- 协作编辑、远程画板账号、跨设备同步和系统级绘图能力。

## 验收标准

| #   | 操作                             | 预期结果                                          | 状态 |
| --- | -------------------------------- | ------------------------------------------------- | ---- |
| 1   | 在有旧笔迹的库中打开无边记       | 默认画板显示原笔迹，SQLite 中的对象保留笔色和坐标 | ✅   |
| 2   | 绘制、撤销和重做                 | 画布和 SQLite 中的对象一致                        | ✅   |
| 3   | 拒绝 SQLite 保存写入，再绘制一笔 | 笔迹仍可见。恢复存储后，重试提交最新画布          | ✅   |
| 4   | 拒绝 SQLite 清空写入             | 画布和已保存对象均保留。恢复存储后，重试清空      | ✅   |
| 5   | 插入形状和便笺后刷新             | 已保存对象从本地库恢复                            | ✅   |
| 6   | 切换侧栏、网格、缩放和画板       | 控件更新对应视图，新建画板与原画板分别保存        | ✅   |

## 验收证据

2026-11-18 本地正式构建自动验收完成，未提交、未发布。正式构建上的 `freeform-workflow` 检查组验证了笔迹持久化、INSERT/DELETE 失败保护、Retry 和刷新恢复，报告见[证据](../../evidence/2026-11-17/aiao-freeform-workflow-green.json)。

- `NX_NO_CLOUD=true pnpm nx run aiao-desktop-web:typecheck --output-style=static`、`NX_NO_CLOUD=true pnpm nx run aiao-desktop-web:lint --output-style=static` 和 `NX_NO_CLOUD=true pnpm nx run aiao-desktop-e2e:lint --output-style=static`：全部通过。
- `NX_NO_CLOUD=true pnpm nx run aiao-desktop-web:build --configuration=production --output-style=static`：正式构建通过。
- `E2E_TRACE=1 NX_NO_CLOUD=true pnpm nx run aiao-desktop-e2e:e2e --group=freeform-workflow --parallel=1 --report=/tmp/aiao-freeform-workflow-green.json --output-style=static`：6 项全绿，`strokePersists`、`failedInsertKeepsStroke`、`retryPersistsStroke`、`failedClearKeepsStrokes`、`retryClearsStrokes` 和 `survivesReload` 均为 `true`，无页面错误。

2026-12-05 的 Drawnix 版本使用 `freeform-workflow` 验证旧笔迹迁移、保存和清空失败保护、刷新恢复，以及看板与视图控件。 清空检查也验证了确认框标题居中、取消按钮获得初始焦点，以及 Esc 关闭后焦点回到看板选项。

## 实现文件

- `aiao-desktop/apps/web/src/app/apps/freeform/freeform.ts` — 看板、工具栏和失败提示
- `aiao-desktop/apps/web/src/app/apps/freeform/freeform-library.ts` — SQLite 看板和旧笔迹迁移
- `aiao-desktop/apps/web/src/app/apps/freeform/freeform-save.ts` — 顺序保存、合并后续编辑与失败重试
- `aiao-desktop/apps/web/src/app/apps/freeform/freeform-surface.ts` — Plait Angular 画板接入与快捷键
- `aiao-desktop/apps/e2e/src/groups/freeform-workflow.mjs` — 正式构建浏览器验收

## References

- [A06 内置应用任务核查与补齐](../../plans/2026-11-17-builtin-workflows.md)
- [Aiao Desktop 验收台账](../../verification-report.md)
