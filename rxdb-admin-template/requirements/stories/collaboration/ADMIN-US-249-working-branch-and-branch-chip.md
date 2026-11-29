---
id: ADMIN-US-249
title: 工作分支：保存即有分支与顶栏分支芯片
status: Backlog
priority: High
epic: ADMIN-EPIC-008
created: 2026-11-29
updated: 2026-11-29
tags: [admin, branch, working-tree, collaboration]
dependsOn: [ADMIN-US-238, ADMIN-US-227]
capabilities: [rxdb:US-306, rxdb:US-308]
---

# 用户故事：工作分支：保存即有分支与顶栏分支芯片

## 作为/我想要/以便

**作为** 有编辑权的成员
**我想要** 直接开始改数据，系统替我开一条分支，并在顶栏告诉我在哪
**以便** 不用先学新建任务，也不会把修改写错地方

## 背景

- 交付阶段：阶段 1，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-008](../../epics/ADMIN-EPIC-008.md)。
- 承接的旧验收：ADMIN-US-205 AC#2、AC#4、AC#7；ADMIN-US-221 AC#6。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。

## 范围边界

### In Scope

- 分支芯片与下拉
- 保存第一条修改即出现分支
- 上下文条
- 切换与新建分支
- 刷新恢复

### Out of Scope

- 归档、删除、移交（ADMIN-US-253、ADMIN-US-254）
- 直接推送空间的主干位置（ADMIN-US-261）
- 工作树（ADMIN-US-260）

## 验收标准

| #   | 前置条件                     | 操作                         | 预期结果                                                                                                               | 状态 |
| --- | ---------------------------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 进入需要审核的空间，没有修改 | 查看顶栏                     | 芯片显示「主干」，实体页是本机已拉取的主干数据                                                                         | ⬜   |
| 2   | 同上，有编辑权               | 直接新增或编辑一条记录并保存 | 不需先点新建；芯片变为「分支：某某的修改 · 未推送 1 · 仅在此设备」，上下文条用文字写明合并后才进入主干；未推送前可改名 | ⬜   |
| 3   | 我有多条分支                 | 打开芯片下拉并在分支间切换   | 列出主干与我未归档的分支及各自项数；切换后列表随分支变化，各分支的修改互不丢失                                         | ⬜   |
| 4   | 当前分支有未推送修改         | 点「新建分支…」              | 询问把这些修改带到新分支还是留在原分支，结果与所选一致                                                                 | ⬜   |
| 5   | 表单有未保存输入             | 切换分支                     | 被拦下并定位表单                                                                                                       | ⬜   |
| 6   | 在某条分支上有已保存的修改   | 刷新或重开浏览器             | 回到同一条分支，修改都在                                                                                               | ⬜   |
| 7   | 只读成员                     | 查看芯片                     | 只显示「主干」，没有新建入口                                                                                           | ⬜   |
| 8   | 三端                         | 运行同一份用例               | 结果一致                                                                                                               | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

- 所有成员（含只读）常驻主干头上的一条本机子分支；干净时显示为「主干」，每次拉取后随主干重建。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/client/team-tasks.ts`
- `rxdb-admin-template/packages/collaboration/src/client/task-ledger.ts`

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)
- 前置：[ADMIN-US-238 团队空间的实体页](ADMIN-US-238-team-space-entity-pages.md)
- 前置：[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)
- 平台能力：[US-306 工作树与提交操作](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)
- 平台能力：[US-308 分支隔离与跨 realm 冲突检测](../../../../requirements/stories/collaboration/US-308-branch-isolation-conflict.md)
