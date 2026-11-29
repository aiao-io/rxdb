---
id: ADMIN-US-238
title: 团队空间的实体页
status: Backlog
priority: High
epic: ADMIN-EPIC-007
created: 2026-11-29
updated: 2026-11-29
tags: [admin, space, entity, working-tree, collaboration]
dependsOn: [ADMIN-US-237, ADMIN-US-224]
capabilities: [rxdb:US-029, rxdb:US-039, rxdb:US-306]
---

# 用户故事：团队空间的实体页

## 作为/我想要/以便

**作为** 团队成员
**我想要** 像用本机数据一样用完整的实体页浏览和编辑团队数据
**以便** 不必在固定高度的小区域里翻一张没有筛选和分页的大表

## 背景

- 交付阶段：阶段 1，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)。
- 承接的旧验收：ADMIN-US-205 AC#1、AC#3、AC#6；ADMIN-US-221 AC#2。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。

## 范围边界

### In Scope

- 空间路由下的实体页（筛选、排序、分页、详情、表单）
- 数据来自本机
- 协作页内嵌编辑区与全量只读表下线

### Out of Scope

- 搜索与概览（ADMIN-US-247）
- 首次载入进度与导入（ADMIN-US-239）
- 只读打开同事的分支

## 验收标准

| #   | 前置条件                             | 操作                                   | 预期结果                                                          | 状态 |
| --- | ------------------------------------ | -------------------------------------- | ----------------------------------------------------------------- | ---- |
| 1   | 已进入团队空间                       | 点侧栏任一实体                         | 打开与本机数据同一套实体页，数据来自本机；浏览不产生任何修改      | ⬜   |
| 2   | 有编辑权，已在一条分支上             | 跨实体新增、编辑、删除并保存，然后刷新 | 修改只保存在本机，↑N 随之变化，刷新后都在；其他成员与主干不受影响 | ⬜   |
| 3   | 只有查看权                           | 打开实体页，并绕过界面写入             | 没有新增入口、行只读并说明原因；绕过界面的写入被本机拒绝          | ⬜   |
| 4   | 原协作页的内嵌编辑区与共享数据只读表 | 查找                                   | 已移除，其余分区成为空间路由下的页面                              | ⬜   |
| 5   | 三端                                 | 运行同一份用例                         | 结果一致                                                          | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

- 与 ADMIN-US-249 同批交付；ADMIN-US-249 之前写入口沿用现有「新建分支」后才可用。同一实体类不能注册到两个实例，空间子树用克隆实体类与路由级 Provider。

## 实现文件

- `rxdb-admin-template/apps/react/src/app/pages/team-editor.tsx`
- `rxdb-admin-template/packages/collaboration/src/client/team-database.ts`

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)
- 前置：[ADMIN-US-237 空间切换器、空间路由与上下文恢复](ADMIN-US-237-space-switcher-routes-restore.md)
- 前置：[ADMIN-US-224 团队库接入标准 Supabase 适配器：身份核对、成员授权快照与按权限显隐](ADMIN-US-224-team-database-standard-grants.md)
- 平台能力：[US-029 按作用域的成员写权限：实体声明作用域与所需权限，本地写入口快速拒绝，三端按行显隐入口](../../../../requirements/stories/core/US-029-rbac-owner-role-permission.md)
- 平台能力：[US-039 整库一个作用域：库里每一行都属于同一个团队时，实体不带作用域列也能按授权快照判定写入、三端按权限显隐](../../../../requirements/stories/core/US-039-instance-access-scope.md)
- 平台能力：[US-306 工作树与提交操作](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)
