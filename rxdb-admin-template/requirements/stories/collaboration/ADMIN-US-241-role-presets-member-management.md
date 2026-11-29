---
id: ADMIN-US-241
title: 角色预设与成员管理
status: Backlog
priority: High
epic: ADMIN-EPIC-007
created: 2026-11-29
updated: 2026-11-29
tags: [admin, permission, role, membership, collaboration]
dependsOn: [ADMIN-US-203, ADMIN-US-225, ADMIN-US-237]
capabilities: []
---

# 用户故事：角色预设与成员管理

## 作为/我想要/以便

**作为** 空间管理员
**我想要** 给成员选一个角色，而不是逐人勾六项权限
**以便** 授权不出错，成员也说得清自己能做什么

## 背景

- 交付阶段：阶段 3，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)。
- 承接的旧验收：ADMIN-US-203 AC#1（界面呈现）。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。

## 范围边界

### In Scope

- 五个角色与一句话说明
- 「自定义…」保留六项复选
- 改角色即时生效
- 账号菜单与切换器显示我的角色

### Out of Scope

- 角色表与全局角色
- 实体级权限
- 邀请流程（ADMIN-US-245）

## 验收标准

| #   | 前置条件                                     | 操作           | 预期结果                                                            | 状态 |
| --- | -------------------------------------------- | -------------- | ------------------------------------------------------------------- | ---- |
| 1   | 管理员打开「成员与角色」                     | 查看成员表     | 每人一个角色下拉，五个角色各带一句说明；六项复选折叠在「自定义…」里 | ⬜   |
| 2   | 某成员的权限组合不等于任何预设               | 查看           | 显示为「自定义」，可展开查看                                        | ⬜   |
| 3   | 管理员把某成员由编辑者改为只读成员           | 保存           | 对方不刷新即生效，服务端按新权限裁决                                | ⬜   |
| 4   | 尝试授予自己没有的权限，或降级最后一名管理员 | 保存           | 被拒并说明原因                                                      | ⬜   |
| 5   | 五个预置账号                                 | 对照角色常量   | 前端下拉、服务端校验与种子使用同一份定义，逐项一致                  | ⬜   |
| 6   | 三端                                         | 运行同一份用例 | 结果一致                                                            | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

- 不新增服务端命令，不依赖平台新能力。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/client/admin-view.ts`
- `rxdb-admin-template/packages/collaboration/src/model.ts`

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)
- 前置：[ADMIN-US-203 团队操作权限与服务端隔离](ADMIN-US-203-permission-server-isolation.md)
- 前置：[ADMIN-US-225 三端全栈验收基座、角色预置账号与旧验收证据连续性](ADMIN-US-225-fullstack-acceptance-base-evidence-continuity.md)
- 前置：[ADMIN-US-237 空间切换器、空间路由与上下文恢复](ADMIN-US-237-space-switcher-routes-restore.md)
