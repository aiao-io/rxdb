---
id: ADMIN-US-252
title: 离线开工
status: Backlog
priority: Medium
epic: ADMIN-EPIC-008
created: 2026-11-29
updated: 2026-11-29
tags: [admin, branch, offline, collaboration]
dependsOn: [ADMIN-US-249, ADMIN-US-229]
capabilities: [rxdb:US-306]
---

# 用户故事：离线开工

## 作为/我想要/以便

**作为** 网络不稳定的成员
**我想要** 离线时也能开始一次新的修改
**以便** 不会因为没网就无法开工

## 背景

- 交付阶段：阶段 2，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-008](../../epics/ADMIN-EPIC-008.md)。
- 承接的旧验收：ADMIN-US-206 AC#3。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。

## 范围边界

### In Scope

- 离线保存与新建分支
- 联网后由我点推送
- 从未进入过的空间离线不可用的说明

### Out of Scope

- 离线拉取、合并、送审

## 验收标准

| #   | 前置条件                           | 操作                       | 预期结果                                                          | 状态 |
| --- | ---------------------------------- | -------------------------- | ----------------------------------------------------------------- | ---- |
| 1   | 离线，此设备进入过该空间，有编辑权 | 保存修改并新建一条命名分支 | 都成功，芯片标「仅在此设备」                                      | ⬜   |
| 2   | 网络恢复                           | 等待，然后点推送           | 恢复后不自动上传，顶栏提示有 N 项待推送；点击后分支登记并上传成功 | ⬜   |
| 3   | 离线期间主干已前进                 | 联网后推送                 | 仍然成功，芯片显示落后主干的版本数                                | ⬜   |
| 4   | 此设备从未进入过的空间             | 离线打开                   | 不可进入并说明首次进入需要联网                                    | ⬜   |
| 5   | 三端                               | 运行同一份离线用例         | 结果一致                                                          | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

- 不新增服务端命令，不依赖平台新能力。

## 实现文件

- 待实现时登记。

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)
- 前置：[ADMIN-US-249 工作分支：保存即有分支与顶栏分支芯片](ADMIN-US-249-working-branch-and-branch-chip.md)
- 前置：[ADMIN-US-229 顶栏显式推送](ADMIN-US-229-explicit-push.md)
- 平台能力：[US-306 工作树与提交操作](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)
