---
id: ADMIN-US-247
title: 团队空间的搜索、概览与命令面板
status: Backlog
priority: Medium
epic: ADMIN-EPIC-007
created: 2026-11-29
updated: 2026-11-29
tags: [admin, space, search, dashboard, collaboration]
dependsOn: [ADMIN-US-238]
capabilities: [rxdb:US-306]
---

# 用户故事：团队空间的搜索、概览与命令面板

## 作为/我想要/以便

**作为** 团队成员
**我想要** 在团队空间里用全局搜索、概览与命令面板
**以便** 团队数据和本机数据一样好找

## 背景

- 交付阶段：阶段 7，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)。

## 范围边界

### In Scope

- 当前空间当前分支范围的搜索
- 空间概览
- 命令面板限定当前空间

### Out of Scope

- 跨空间或跨分支搜索

## 验收标准

| #   | 前置条件           | 操作               | 预期结果                                                                                       | 状态 |
| --- | ------------------ | ------------------ | ---------------------------------------------------------------------------------------------- | ---- |
| 1   | 团队空间有数据     | 搜索关键词         | 结果只来自当前空间的当前分支，含我未推送的修改                                                 | ⬜   |
| 2   | 切换分支或拉取之后 | 重复同一搜索       | 结果随当前数据更新，不残留上一分支的内容                                                       | ⬜   |
| 3   | 已进入团队空间     | 打开概览与命令面板 | 统计来自当前空间，另显示当前分支、未推送项数、待拉取版本数与待我审核数；跳转目标限定在当前空间 | ⬜   |
| 4   | 三端               | 运行同一份用例     | 结果一致                                                                                       | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

- ADMIN-US-226 的对应验证不通过则保持 Blocked，菜单项不出现。
- 平台缺口「working-tree 库与搜索、活动索引的组合验收」：团队库今天明确不装搜索与活动索引，同库且随切分支换数据的行为没有验收。 平台交付前：团队空间只交付实体页，搜索与概览菜单项不出现，ADMIN-US-247 保持 Blocked。

## 实现文件

- 待实现时登记。

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)
- 前置：[ADMIN-US-238 团队空间的实体页](ADMIN-US-238-team-space-entity-pages.md)
- 平台能力：[US-306 工作树与提交操作](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)
