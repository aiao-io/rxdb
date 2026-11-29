---
id: ADMIN-US-258
title: 版本历史、对比与恢复
status: Backlog
priority: Medium
epic: ADMIN-EPIC-008
created: 2026-11-29
updated: 2026-11-29
tags: [admin, history, restore, collaboration]
dependsOn: [ADMIN-US-213, ADMIN-US-249]
capabilities: [rxdb:US-307, rxdb:US-320]
---

# 用户故事：版本历史、对比与恢复

## 作为/我想要/以便

**作为** 想回看或找回旧数据的成员
**我想要** 查看主干和分支的版本历史，并把旧版本恢复成我的修改
**以便** 改错了可以回去，而且不破坏历史

## 背景

- 交付阶段：阶段 5，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-008](../../epics/ADMIN-EPIC-008.md)。
- 承接的旧验收：ADMIN-US-213 AC#7（时间线呈现）。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。

## 范围边界

### In Scope

- 主干版本时间线
- 分支版本列表与两版本对比
- 恢复落在一条新分支
- 不可恢复时的原因

### Out of Scope

- 改写或删除历史
- 直接回滚主干

## 验收标准

| #   | 前置条件                                       | 操作                               | 预期结果                                                                     | 状态 |
| --- | ---------------------------------------------- | ---------------------------------- | ---------------------------------------------------------------------------- | ---- |
| 1   | 有查看权                                       | 打开「历史」                       | 主干版本时间线新的在上：谁合并、来自哪条分支、改了几条，可展开字段级改动     | ⬜   |
| 2   | 在某条分支上                                   | 选两个版本对比                     | 按实体、记录、字段呈现差异                                                   | ⬜   |
| 3   | 有编辑权                                       | 对某个主干旧版本点「恢复到此版本」 | 差异成为一条新分支上的未推送修改，我原来的分支与修改不受影响；主干与历史不变 | ⬜   |
| 4   | 目标版本比本机主干新；或只存在于被合并的侧枝上 | 点恢复                             | 前者提示先拉取；后者被拒并说明原因                                           | ⬜   |
| 5   | 三端                                           | 运行同一份用例                     | 结果一致                                                                     | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

- 平台的恢复要求工作树干净且目标在当前分支可达，所以恢复总是另开一条新分支（沿用 ADMIN-US-213 AC#4 的落点，只改称呼）。

## 实现文件

- 待实现时登记。

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)
- 前置：[ADMIN-US-213 提交历史、合并审计与版本恢复草稿](ADMIN-US-213-history-audit-restore.md)
- 前置：[ADMIN-US-249 工作分支：保存即有分支与顶栏分支芯片](ADMIN-US-249-working-branch-and-branch-chip.md)
- 平台能力：[US-307 历史恢复会话](../../../../requirements/stories/collaboration/US-307-restore-session.md)
- 平台能力：[US-320 放弃与恢复回写业务表](../../../../requirements/stories/collaboration/US-320-discard-restore-projection.md)
