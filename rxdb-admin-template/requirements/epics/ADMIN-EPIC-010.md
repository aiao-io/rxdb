---
id: ADMIN-EPIC-010
status: Backlog
startDate: TBD
targetDate: TBD
owner: jimmy
---

# 本机工作台库下线

## 愿景

工作台具备本机工作台库的全部功能（概览、搜索与命令面板、备份恢复、planning 实体）之后下线本机库，所有业务数据只在共享工作台里。

## 为什么单列一个 Epic

下线本机库要重跑既有验收：三端应用用例改跑 ADMIN-US-225 的全栈基座，模拟认证服务随之退役，模板的最小部署面升到协作迁移加命令入口。下线以 ADMIN-US-246、247、268 交付为前提，旧数据不迁（不打开、不迁移、不删除，同 D-11 第 4 条）；下线之前本机库在 `/local/…`，入口在账号菜单。2026-12-01 的 [D-25](../decisions.md#d-25废除空间统一进共享工作台取消直接推送以压缩合并进入主干) 取消个人空间（ADMIN-US-266 不交付），本 Epic 不再需要产品负责人单独确认；阶段 0 的 V8、V9 已通过。方案与顺序见[统一工作台改动清单](../plans/unified-workbench-tasks.md)，规则见 D-25 与[共享契约](../collaboration-contract.md#下一版规则)的 C08、C12。

## 目标

- [ ] 工作台有备份恢复，恢复之后与云端有明确的对账步骤（[ADMIN-US-268](../stories/collaboration/ADMIN-US-268-backup-restore-cloud-reconcile.md)）
- [ ] ADMIN-US-246、247、268 交付后下线本机工作台库：`/local/…` 子树与账号菜单里的入口删去，既有用例改跑全栈基座（[ADMIN-US-267](../stories/collaboration/ADMIN-US-267-migrate-local-data-into-personal-space.md)）

## 故事

本清单只列范围，状态见 [status-overview](../status-overview.md)。

- [ADMIN-US-266 个人空间：每个账号自带、推送即上云](../stories/collaboration/ADMIN-US-266-personal-space.md) (Medium)
- [ADMIN-US-267 旧本机数据搬入个人空间与工作台库下线](../stories/collaboration/ADMIN-US-267-migrate-local-data-into-personal-space.md) (Medium)
- [ADMIN-US-268 备份恢复与云端对账](../stories/collaboration/ADMIN-US-268-backup-restore-cloud-reconcile.md) (Low)

## 非目标

- 迁移或自动上传旧本机数据
- 个人空间（D-25 取消，ADMIN-US-266 不交付）
- 个人数据走另一条通道
- 云端备份与备份文件加密
