---
id: ADMIN-US-255
title: 看得懂的差异与冲突处理
status: Backlog
priority: High
epic: ADMIN-EPIC-008
created: 2026-11-29
updated: 2026-11-29
tags: [admin, diff, conflict, collaboration]
dependsOn: [ADMIN-US-210, ADMIN-US-211, ADMIN-US-225]
capabilities: []
---

# 用户故事：看得懂的差异与冲突处理

## 作为/我想要/以便

**作为** 处理冲突或审核改动的成员
**我想要** 用记录名称和字段标签看差异，用表单控件选结果
**以便** 不懂记录标识和 JSON 也能完成合并

## 背景

- 交付阶段：阶段 4，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-008](../../epics/ADMIN-EPIC-008.md)。
- 承接的旧验收：ADMIN-US-211 AC#3、AC#7（界面呈现）；ADMIN-US-210 AC#1（呈现方式）。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。

## 范围边界

### In Scope

- 全产品统一的差异呈现
- 三值对比的冲突处理
- 手动填写用表单控件
- 批量选择
- 选择的本机保留

### Out of Scope

- 服务端合并算法变化
- 自动裁决
- 评论定位（ADMIN-US-263）

## 验收标准

| #   | 前置条件                         | 操作                                       | 预期结果                                                                                                 | 状态 |
| --- | -------------------------------- | ------------------------------------------ | -------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 任一处差异                       | 查看                                       | 按实体显示名、记录标题、字段标签呈现，值按字段类型格式化；不出现记录标识与 JSON；超过 500 条时分页       | ⬜   |
| 2   | 存在字段冲突                     | 打开冲突处理                               | 每项并排显示共同起点、我的、主干的三个值，可选用我的、用主干的或手动填写；手动填写使用表单同款控件与校验 | ⬜   |
| 3   | 有多项冲突                       | 点「其余全部用我的」或「其余全部用主干的」 | 剩余项批量填好，仍可逐项修改                                                                             | ⬜   |
| 4   | 一方删除、另一方修改了同一条记录 | 查看                                       | 以整条记录二选一呈现，并说明对关联记录的影响                                                             | ⬜   |
| 5   | 已做部分选择                     | 刷新页面                                   | 选择仍在；输入版本变化后提示重新确认                                                                     | ⬜   |
| 6   | 提交选择后检查不通过             | 查看                                       | 逐条定位到记录与字段并用业务语言给出原因                                                                 | ⬜   |
| 7   | 三端                             | 运行同一份真实冲突用例                     | 结果一致                                                                                                 | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

- 不新增服务端命令，不依赖平台新能力。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/client/pr-view.ts`
- `rxdb-admin-template/packages/collaboration/src/client/resolution-input.ts`

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)
- 前置：[ADMIN-US-210 数据差异展示与合并前检查](ADMIN-US-210-diff-checks.md)
- 前置：[ADMIN-US-211 三方冲突检测与合并预览](ADMIN-US-211-three-way-conflict-preview.md)
- 前置：[ADMIN-US-225 三端全栈验收基座、角色预置账号与旧验收证据连续性](ADMIN-US-225-fullstack-acceptance-base-evidence-continuity.md)
