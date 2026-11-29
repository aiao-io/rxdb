---
id: ADMIN-US-253
title: 分支管理：列表、改名、归档、恢复与删除
status: Backlog
priority: High
epic: ADMIN-EPIC-008
created: 2026-11-29
updated: 2026-11-29
tags: [admin, branch, management, collaboration]
dependsOn: [ADMIN-US-249, ADMIN-US-230]
capabilities: [rxdb:US-306, rxdb:US-312]
---

# 用户故事：分支管理：列表、改名、归档、恢复与删除

## 作为/我想要/以便

**作为** 有编辑权的成员
**我想要** 在一个页面管理我的全部分支
**以便** 过期的分支可以收起来或删掉

## 背景

- 交付阶段：阶段 5，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-008](../../epics/ADMIN-EPIC-008.md)。

## 范围边界

### In Scope

- 「我的分支」与「已归档」
- 状态、领先与落后、关联变更请求
- 改名、归档、恢复、软删除
- 合并后自动归档（含存量）

### Out of Scope

- 他人分支与移交（ADMIN-US-254）
- 永久清除云端版本

## 验收标准

| #   | 前置条件                                             | 操作                                       | 预期结果                                                                                                   | 状态 |
| --- | ---------------------------------------------------- | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 有编辑权                                             | 打开「分支」页                             | 列出我的分支的名称、状态、最近推送时间、领先与落后、未推送项数、关联变更请求；直接推送产生的隐式分支不列出 | ⬜   |
| 2   | 任一我的分支                                         | 改名                                       | 本机立即生效；已推送的分支，其他成员不刷新即看到新名称                                                     | ⬜   |
| 3   | 一条不在使用的分支                                   | 归档后恢复                                 | 归档后从芯片下拉消失、只读可查；恢复后回到原状态                                                           | ⬜   |
| 4   | 分支已合并进主干（含升级前合并的）                   | 查看                                       | 已自动归档，仍可查看其版本与改动                                                                           | ⬜   |
| 5   | 有未推送内容的分支；当前所在或有进行中变更请求的分支 | 删除                                       | 前者列出将丢失的项数并二次确认，云端版本保留供审计；后者按钮停用并写明原因                                 | ⬜   |
| 6   | 只读成员；三端                                       | 访问页面并直接调用改名命令；运行同一份用例 | 可查看、无管理入口，服务端拒绝；三端一致                                                                   | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

- 服务端：分支可变状态表（名称、状态、所有者、时间）及变更日志，任务表保持只追加
- 服务端：命令：改名、归档、恢复、软删除，遵守既有锁顺序；专用角色授权清单复验

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/server/tasks.ts`
- `rxdb-admin-template/supabase/migrations/`

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)
- 前置：[ADMIN-US-249 工作分支：保存即有分支与顶栏分支芯片](ADMIN-US-249-working-branch-and-branch-chip.md)
- 前置：[ADMIN-US-230 顶栏显式拉取：主干落地并立即可见](ADMIN-US-230-explicit-pull-visible.md)
- 平台能力：[US-306 工作树与提交操作](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)
- 平台能力：[US-312 不切换分支就对比两条分支、预览一次合并（含覆盖标注）](../../../../requirements/stories/collaboration/US-312-branch-compare-merge-preview.md)
