---
id: ADMIN-US-264
title: 主干无冲突前进时保留已有批准（空间开关）
status: Backlog
priority: Low
epic: ADMIN-EPIC-009
created: 2026-11-29
updated: 2026-11-29
tags: [admin, review, approval, policy, collaboration]
dependsOn: [ADMIN-US-262, ADMIN-US-209, ADMIN-US-212, ADMIN-US-216, ADMIN-US-243]
capabilities: []
---

# 用户故事：主干无冲突前进时保留已有批准（空间开关）

## 作为/我想要/以便

**作为** 活跃团队的空间管理员
**我想要** 按空间决定主干无冲突前进后已有批准是否保留
**以便** 不必因为别人先合并就把同样的内容再审一遍

## 背景

- 交付阶段：阶段 6，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-009](../../epics/ADMIN-EPIC-009.md)。
- 承接的旧验收：ADMIN-US-209 AC#3、ADMIN-US-212 AC#3 与 AC#11、ADMIN-US-216 AC#3（仅在开关开启时按本故事修订）。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。

## 范围边界

### In Scope

- 空间设置里的开关（默认关闭）
- 保留的严格条件
- 开启后仍然成立的保证
- 独立安全评审

### Out of Scope

- 改变默认值
- 有冲突或净变更变化时保留批准

## 验收标准

| #   | 前置条件                                                     | 操作                                                           | 预期结果                                 | 状态 |
| --- | ------------------------------------------------------------ | -------------------------------------------------------------- | ---------------------------------------- | ---- |
| 1   | 存量与新建空间                                               | 查看开关                                                       | 默认关闭，行为与升级前一致；修改写入审计 | ⬜   |
| 2   | 开关开启，主干前进且新旧预览的来源侧净变更与冲突选择完全相同 | 查看变更请求                                                   | 已有批准保留并标明「沿用自上一份预览」   | ⬜   |
| 3   | 开关开启，但净变更或冲突选择有任何不同                       | 查看变更请求                                                   | 已有批准失效，需要重审                   | ⬜   |
| 4   | 开关开启                                                     | 逐条验证退回修改、必须处理的讨论、检查、撤权即失效、不能审自己 | 这些保证全部照旧成立                     | ⬜   |
| 5   | 三端                                                         | 运行同一份用例                                                 | 结果一致                                 | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

- ADMIN-US-216 AC#7 要求规则例外另行修订故事与验收，本故事即该修订；根 epic-017「不放宽任何一条」的措辞同批修订。
- 服务端：空间策略增加开关；前后端共用的批准有效性规则随之调整

## 实现文件

- 待实现时登记。

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)
- 前置：[ADMIN-US-262 一步送审与请求合并](ADMIN-US-262-one-step-submit-request-merge.md)
- 前置：[ADMIN-US-209 数据 PR 审核、批准与要求修改](ADMIN-US-209-review-approval.md)
- 前置：[ADMIN-US-212 有权限合并与原子提交](ADMIN-US-212-authorized-atomic-merge.md)
- 前置：[ADMIN-US-216 多级审批与可配置合并规则](ADMIN-US-216-multi-level-approval.md)
- 前置：[ADMIN-US-243 空间设置：主干保护与审批阶段配置](ADMIN-US-243-space-settings-protection-stages.md)
