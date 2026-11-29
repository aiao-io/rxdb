---
id: ADMIN-US-263
title: 审核一屏完成：合并条件清单、批准并合并与自动合并
status: Backlog
priority: High
epic: ADMIN-EPIC-009
created: 2026-11-29
updated: 2026-11-29
tags: [admin, review, approval, merge, collaboration]
dependsOn: [ADMIN-US-262, ADMIN-US-209, ADMIN-US-212, ADMIN-US-216, ADMIN-US-241, ADMIN-US-255, ADMIN-US-235]
capabilities: []
---

# 用户故事：审核一屏完成：合并条件清单、批准并合并与自动合并

## 作为/我想要/以便

**作为** 审核者与有合并权的成员
**我想要** 打开变更请求就看懂改了什么、还差什么，并一键给出结论
**以便** 不用靠试错知道能不能合并

## 背景

- 交付阶段：阶段 6，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-009](../../epics/ADMIN-EPIC-009.md)。
- 承接的旧验收：ADMIN-US-216 AC#5（审核者手选阶段）；ADMIN-US-208 AC#1（四页签布局）。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。

## 范围边界

### In Scope

- 改动、检查、讨论、合并条件同屏
- 合并条件清单
- 审批阶段自动归入
- 批准并合并与自动合并
- 在改动上直接评论、提及多选

### Out of Scope

- 改变审核聚合规则
- 作者审核自己的变更
- 批量审核

## 验收标准

| #   | 前置条件                                                 | 操作                                   | 预期结果                                                                                                 | 状态 |
| --- | -------------------------------------------------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 审核者打开待审核的变更请求                               | 查看                                   | 一屏内看到改动、检查结果、讨论与合并条件清单，不需切页签或选阶段                                         | ⬜   |
| 2   | 合并条件未全部满足                                       | 查看清单与合并按钮                     | 逐项标明是否满足；按钮停用并指向第一项未满足的条件                                                       | ⬜   |
| 3   | 空间里没有任何非作者的审核者                             | 查看清单                               | 出现「当前没有可以批准此变更的成员」，给出邀请审核者与修改主干保护两条出路                               | ⬜   |
| 4   | 两个阶段都未指定审核人，同一名审核者                     | 批准                                   | 只计入最靠前的未满阶段；他再次操作也不能独自满足第二个阶段                                               | ⬜   |
| 5   | 审核者同时有合并权；或有合并权者开启了「通过后自动合并」 | 点「批准并合并」；最后一个批准到位     | 前者一次完成且合并人为本人；后者由服务端合并，审计同时记批准人与开启者，开启者已失去合并权则不合并并通知 | ⬜   |
| 6   | 只有编辑权的作者                                         | 查找自动合并开关与批准入口，并直接调用 | 界面没有；服务端拒绝                                                                                     | ⬜   |
| 7   | 改动列表                                                 | 点某条记录或字段发起评论并提及两名成员 | 评论自动带上定位，无需手填标识                                                                           | ⬜   |
| 8   | 三端                                                     | 运行同一份多角色用例                   | 结果一致                                                                                                 | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

- 服务端：批准只计入一个阶段：前置已完成、本人合格、未满员的最靠前阶段
- 服务端：自动合并标记记在变更请求行上；带标记的审核先对共享引用加排他锁再读分支引用；合并前复核开启者的 merge 与成员代次
- 服务端：批准与合并可在一次请求内完成并各自留审计

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/client/pr-view.ts`
- `rxdb-admin-template/packages/collaboration/src/approval.ts`

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)
- 前置：[ADMIN-US-262 一步送审与请求合并](ADMIN-US-262-one-step-submit-request-merge.md)
- 前置：[ADMIN-US-209 数据 PR 审核、批准与要求修改](ADMIN-US-209-review-approval.md)
- 前置：[ADMIN-US-212 有权限合并与原子提交](ADMIN-US-212-authorized-atomic-merge.md)
- 前置：[ADMIN-US-216 多级审批与可配置合并规则](ADMIN-US-216-multi-level-approval.md)
- 前置：[ADMIN-US-241 角色预设与成员管理](ADMIN-US-241-role-presets-member-management.md)
- 前置：[ADMIN-US-255 看得懂的差异与冲突处理](ADMIN-US-255-readable-diff-conflict-resolution.md)
- 前置：[ADMIN-US-235 合并之后的本机落地](ADMIN-US-235-after-merge-local-landing.md)
