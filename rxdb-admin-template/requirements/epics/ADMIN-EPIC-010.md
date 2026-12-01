---
id: ADMIN-EPIC-010
status: Backlog
startDate: TBD
targetDate: TBD
owner: jimmy
---

# 个人空间合一

## 愿景

每个账号自带一个能上云的个人空间，旧本机数据由用户决定何时搬入。

## 为什么单列一个 Epic

要退役工作台库并重跑既有验收，需产品负责人单独确认。下线以 ADMIN-US-246、ADMIN-US-247 交付为前提：ADMIN-US-267 分两步，步骤一（搬入引导）随阶段 8 交付，步骤二（工作台库下线）在 246、247 交付后才开工，247 长期 Blocked 时不执行下线，切换器保留「本机数据」。个人空间固定为直接推送，以 ADMIN-US-261 与 ADMIN-US-248 的规模复测在预算内为前提；备份恢复以 ADMIN-US-226 的 V9 通过为开工前提。方案与分阶段顺序见[计划](../plans/sync-workbench-redesign-tasks.md)，规则见 [D-14、D-17](../decisions.md#d-14单一数据通道) 与[共享契约](../collaboration-contract.md#下一版规则)的 C08、C10。

## 目标

- [ ] 每个账号自带一个能上云的个人空间，固定为直接推送，只有本人（[ADMIN-US-266](../stories/collaboration/ADMIN-US-266-personal-space.md)）
- [ ] 旧本机数据由用户预览后搬入个人空间，不自动上传；246、247 交付后工作台库下线，既有用例在个人空间上复验（[ADMIN-US-267](../stories/collaboration/ADMIN-US-267-migrate-local-data-into-personal-space.md)）
- [ ] 备份恢复之后与云端有明确的对账步骤；V9 通过后开工，不通过时标为 Blocked（[ADMIN-US-268](../stories/collaboration/ADMIN-US-268-backup-restore-cloud-reconcile.md)）

## 故事

本清单只列范围，状态见 [status-overview](../status-overview.md)。

- [ADMIN-US-266 个人空间：每个账号自带、推送即上云](../stories/collaboration/ADMIN-US-266-personal-space.md) (Medium)
- [ADMIN-US-267 旧本机数据搬入个人空间与工作台库下线](../stories/collaboration/ADMIN-US-267-migrate-local-data-into-personal-space.md) (Medium)
- [ADMIN-US-268 备份恢复与云端对账](../stories/collaboration/ADMIN-US-268-backup-restore-cloud-reconcile.md) (Low)

## 非目标

- 自动上传旧数据
- 个人数据走另一条通道
- 跨空间导入，以及把个人空间升级为团队空间
- 云端备份与备份文件加密
