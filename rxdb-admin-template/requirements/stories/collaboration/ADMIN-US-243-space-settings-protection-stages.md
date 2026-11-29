---
id: ADMIN-US-243
title: 空间设置：主干保护与审批阶段配置
status: Backlog
priority: High
epic: ADMIN-EPIC-007
created: 2026-11-29
updated: 2026-11-29
tags: [admin, space, policy, approval, collaboration]
dependsOn: [ADMIN-US-241, ADMIN-US-216, ADMIN-US-237]
capabilities: []
---

# 用户故事：空间设置：主干保护与审批阶段配置

## 作为/我想要/以便

**作为** 空间管理员
**我想要** 在一个设置页决定修改怎样进入主干
**以便** 小团队不必走审核，严肃数据仍走审核

## 背景

- 交付阶段：阶段 3，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)。
- 承接的旧验收：ADMIN-US-216 AC#4（策略呈现为三档保护）。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。

## 范围边界

### In Scope

- 空间设置页（后续开关都落在这里）
- 三档主干保护
- 多级审批的阶段配置迁入
- 修改留审计并通知

### Out of Scope

- 直接推送动作本身（ADMIN-US-261）
- 批准保留开关（ADMIN-US-264）

## 验收标准

| #   | 前置条件                       | 操作                             | 预期结果                                                                       | 状态 |
| --- | ------------------------------ | -------------------------------- | ------------------------------------------------------------------------------ | ---- |
| 1   | 管理员打开空间设置             | 查看                             | 有主干保护三档与各自说明；选「多级审批」时可配置阶段名、人数、指定审核人与先后 | ⬜   |
| 2   | 管理员修改主干保护             | 保存                             | 写入审计；进行中的变更请求按新规则重算，相关成员收到通知                       | ⬜   |
| 3   | 非管理员                       | 打开设置地址，并直接调用修改命令 | 界面无入口；服务端拒绝                                                         | ⬜   |
| 4   | 升级前已配置的免审批或多级策略 | 升级后查看                       | 分别显示为直接推送或多级审批，行为不变                                         | ⬜   |
| 5   | 三端                           | 运行同一份用例                   | 结果一致                                                                       | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

- 不新增服务端命令，不依赖平台新能力。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/client/admin-view.ts`

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)
- 前置：[ADMIN-US-241 角色预设与成员管理](ADMIN-US-241-role-presets-member-management.md)
- 前置：[ADMIN-US-216 多级审批与可配置合并规则](ADMIN-US-216-multi-level-approval.md)
- 前置：[ADMIN-US-237 空间切换器、空间路由与上下文恢复](ADMIN-US-237-space-switcher-routes-restore.md)
