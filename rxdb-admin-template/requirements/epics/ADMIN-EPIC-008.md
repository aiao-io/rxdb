---
id: ADMIN-EPIC-008
status: Backlog
startDate: TBD
targetDate: TBD
owner: jimmy
---

# 分支与工作树

## 愿景

保存即有分支，随时知道自己在哪条分支上，能整理、交接、更新、回看；需要时并行处理另一条分支。

## 为什么单列一个 Epic

产品负责人的独立诉求，含本机一致性这一承重风险。 方案与分阶段顺序见[计划](../plans/sync-workbench-redesign-tasks.md)。

## 目标

- [ ] 保存即有分支，本机一致性受保护，存量平滑升级，离线可开工（[ADMIN-US-249](../stories/collaboration/ADMIN-US-249-working-branch-and-branch-chip.md)、[ADMIN-US-250](../stories/collaboration/ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md)、[ADMIN-US-251](../stories/collaboration/ADMIN-US-251-upgrade-existing-tasks-ledger-pending.md)、[ADMIN-US-252](../stories/collaboration/ADMIN-US-252-offline-start.md)）
- [ ] 分支可整理、可交接：改名、归档、删除、移交，看见同事在改什么（[ADMIN-US-253](../stories/collaboration/ADMIN-US-253-branch-management.md)、[ADMIN-US-254](../stories/collaboration/ADMIN-US-254-team-branches-transfer.md)）
- [ ] 更新分支与看得懂的冲突处理（[ADMIN-US-255](../stories/collaboration/ADMIN-US-255-readable-diff-conflict-resolution.md)、[ADMIN-US-256](../stories/collaboration/ADMIN-US-256-update-branch-local-or-unreviewed.md)、[ADMIN-US-257](../stories/collaboration/ADMIN-US-257-succeed-reviewed-branch-with-trace.md)）
- [ ] 版本历史可回看、可恢复（[ADMIN-US-258](../stories/collaboration/ADMIN-US-258-version-history-compare-restore.md)）
- [ ] 工作树：为另一条分支开独立编辑位并集中管理（通过阶段 0 的前置后）（[ADMIN-US-260](../stories/collaboration/ADMIN-US-260-worktree-parallel-editing-management.md)）

## 故事

本清单只列范围，状态见 [status-overview](../status-overview.md)。

- [ADMIN-US-249 工作分支：保存即有分支与顶栏分支芯片](../stories/collaboration/ADMIN-US-249-working-branch-and-branch-chip.md) (High)
- [ADMIN-US-250 本机一致性保护：多标签页、切换与导入期间不写错分支、撤销边界](../stories/collaboration/ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md) (High)
- [ADMIN-US-251 升级不丢工作：存量任务、本机记录与待确认请求](../stories/collaboration/ADMIN-US-251-upgrade-existing-tasks-ledger-pending.md) (Medium)
- [ADMIN-US-252 离线开工](../stories/collaboration/ADMIN-US-252-offline-start.md) (Medium)
- [ADMIN-US-253 分支管理：列表、改名、归档、恢复与删除](../stories/collaboration/ADMIN-US-253-branch-management.md) (High)
- [ADMIN-US-254 团队分支：看见同事在改什么，并能移交](../stories/collaboration/ADMIN-US-254-team-branches-transfer.md) (Medium)
- [ADMIN-US-255 看得懂的差异与冲突处理](../stories/collaboration/ADMIN-US-255-readable-diff-conflict-resolution.md) (High)
- [ADMIN-US-256 更新分支：把主干新版本并进仅在此设备或未送审的分支](../stories/collaboration/ADMIN-US-256-update-branch-local-or-unreviewed.md) (High)
- [ADMIN-US-257 接替已送审的分支并留痕](../stories/collaboration/ADMIN-US-257-succeed-reviewed-branch-with-trace.md) (Medium)
- [ADMIN-US-258 版本历史、对比与恢复](../stories/collaboration/ADMIN-US-258-version-history-compare-restore.md) (Medium)
- [ADMIN-US-260 工作树：为另一条分支开独立编辑位并集中管理](../stories/collaboration/ADMIN-US-260-worktree-parallel-editing-management.md) (High)

## 非目标

- 多人共写同一条分支
- 变基与历史压缩
- 服务端原地更新合并
- 行级未推送标记
