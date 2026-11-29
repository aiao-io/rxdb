---
id: ADMIN-US-267
title: 旧本机数据搬入个人空间与工作台库下线
status: Backlog
priority: Medium
epic: ADMIN-EPIC-010
created: 2026-11-29
updated: 2026-11-29
tags: [admin, space, personal, import, local-first]
dependsOn: [ADMIN-US-266, ADMIN-US-204, ADMIN-US-222, ADMIN-US-239]
capabilities: [rxdb:US-306, rxdb:US-217]
---

# 用户故事：旧本机数据搬入个人空间与工作台库下线

## 作为/我想要/以便

**作为** 升级前就在用本机工作台的用户
**我想要** 由我决定何时把这台设备上原来的数据带进个人空间
**以便** 升级不丢数据，也不会被悄悄上传

## 背景

- 交付阶段：阶段 8，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-010](../../epics/ADMIN-EPIC-010.md)。
- 承接的旧验收：ADMIN-US-222 AC#1（工作台库的定位改为个人空间库；按身份分库保留）。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。

## 范围边界

### In Scope

- 引导卡与预览
- 导入为未推送修改并分批
- 旧库只读保留与确认后清除
- 原工作台路由指向个人空间
- 既有工作台用例复验

### Out of Scope

- 自动上传
- 把旧库原地改造成空间库

## 验收标准

| #   | 前置条件                               | 操作                   | 预期结果                                                                           | 状态 |
| --- | -------------------------------------- | ---------------------- | ---------------------------------------------------------------------------------- | ---- |
| 1   | 旧工作台库里有数据                     | 升级后进入个人空间     | 出现引导卡：预览并导入、以后再说、不需要；不自动导入或上传                         | ⬜   |
| 2   | 引导卡                                 | 预览并确认导入         | 预览显示条数、实体范围与完整性问题；确认后成为未推送修改，超限时自动分批并显示进度 | ⬜   |
| 3   | 导入完成                               | 查看「本机数据」入口   | 旧库只读保留并可导出备份，用户明确确认后才清除                                     | ⬜   |
| 4   | 选择了以后再说                         | 之后再次进入           | 引导卡可从账号菜单找到，切换器保留「本机数据（未同步）」直到处理完                 | ⬜   |
| 5   | ADMIN-US-001～004、101、102 的既有用例 | 在个人空间上以三端运行 | 逐条通过                                                                           | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

- 旧库未启用 working-tree，导入只接受空库换根，所以以导入方式进入新库。

## 实现文件

- 待实现时登记。

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)
- 前置：[ADMIN-US-266 个人空间：每个账号自带、推送即上云](ADMIN-US-266-personal-space.md)
- 前置：[ADMIN-US-204 本地数据上下文隔离与显式导入](ADMIN-US-204-local-context-explicit-import.md)
- 前置：[ADMIN-US-222 本机库按账号隔离：工作台库与团队库按身份命名并绑定](ADMIN-US-222-identity-bound-local-databases.md)
- 前置：[ADMIN-US-239 首次载入、离线浏览与从本机数据导入](ADMIN-US-239-first-load-offline-import-local.md)
- 平台能力：[US-306 工作树与提交操作](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)
- 平台能力：[US-217 本地数据库一致性备份与恢复](../../../../requirements/stories/adapter/US-217-local-database-backup-restore.md)
