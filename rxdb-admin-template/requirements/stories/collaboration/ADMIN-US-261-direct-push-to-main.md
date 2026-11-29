---
id: ADMIN-US-261
title: 直接推送到主干
status: Backlog
priority: High
epic: ADMIN-EPIC-009
created: 2026-11-29
updated: 2026-11-29
tags: [admin, sync, push, merge, policy, collaboration]
dependsOn: [ADMIN-US-243, ADMIN-US-229, ADMIN-US-230, ADMIN-US-256, ADMIN-US-248, ADMIN-US-212, ADMIN-US-235]
capabilities: [rxdb:US-306, rxdb:US-319]
---

# 用户故事：直接推送到主干

## 作为/我想要/以便

**作为** 直接推送空间里有合并权的成员
**我想要** 推送之后别人拉取就能看到
**以便** 小团队不必走审核流程

## 背景

- 交付阶段：阶段 4，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-009](../../epics/ADMIN-EPIC-009.md)。
- 承接的旧验收：ADMIN-US-212 AC#4（免审批合并的入口形态）。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。

## 范围边界

### In Scope

- 在主干位置修改与推送
- 冲突与检查不通过的处置
- 单次上限与中间状态
- 没有合并权时的去向
- 命名分支的「合并到主干」

### Out of Scope

- 客户端直写主干
- 个人空间（ADMIN-US-266）

## 验收标准

| #   | 前置条件                                   | 操作                                 | 预期结果                                                                                                             | 状态 |
| --- | ------------------------------------------ | ------------------------------------ | -------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 直接推送空间，我有合并权                   | 保存一条修改                         | 芯片显示「主干 · 1 项尚未进入主干」，上下文条写「推送后直接进入主干」                                                | ⬜   |
| 2   | 同上，有 3 项，主干另有 2 个他人版本我没拉 | 点推送并确认                         | 修改进入主干；提示写明 3 项已进入主干，并逐条列出一并落到本机的 2 个版本；我的 ↓N 为 0，另一账号 ↓N 增加且拉取后可见 | ⬜   |
| 3   | 主干上同一字段已被他人改过                 | 点推送                               | 整笔不进入主干、云端无半成品；提示拉取并处理冲突，处理后再推送成功                                                   | ⬜   |
| 4   | 检查不通过                                 | 点推送                               | 不进入主干，逐条定位检查项，本机修改保留                                                                             | ⬜   |
| 5   | 修改超过直接推送单次上限（默认 5000 条）   | 点推送                               | 被明确拒绝并指向分批推送；分批上传后尚未合并时显示「已上传、尚未进入主干」并可重试                                   | ⬜   |
| 6   | 我只有编辑权                               | 保存并推送；再直接调用进入主干的命令 | 修改到我的分支，可沿用现有入口创建变更请求；直接调用被服务端拒绝                                                     | ⬜   |
| 7   | 一次直接推送成功后                         | 查看历史与审计；重复点击             | 有一条完整记录且合并人为我；不产生第二个主干版本；分支列表不出现这条隐式分支                                         | ⬜   |
| 8   | 三端                                       | 运行同一份两账号用例                 | 结果一致                                                                                                             | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

- 推送最后一步在跨标签页锁与遮罩下完成本机主干快进与工作分支重建。
- 服务端：复合命令：登记、上传、隐式变更请求、合并预览、检查与合并在单事务内，同一事务内刚生成的预览不重算；仅当零审批阶段且调用者同时有 edit 与 merge；有冲突即整笔拒绝；幂等
- 服务端：按复合命令重测 Edge CPU 与内存并据此定单次上限

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/server/governance.ts`

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)
- 前置：[ADMIN-US-243 空间设置：主干保护与审批阶段配置](ADMIN-US-243-space-settings-protection-stages.md)
- 前置：[ADMIN-US-229 顶栏显式推送](ADMIN-US-229-explicit-push.md)
- 前置：[ADMIN-US-230 顶栏显式拉取：主干落地并立即可见](ADMIN-US-230-explicit-pull-visible.md)
- 前置：[ADMIN-US-256 更新分支：把主干新版本并进仅在此设备或未送审的分支](ADMIN-US-256-update-branch-local-or-unreviewed.md)
- 前置：[ADMIN-US-248 空间规模、配额与保留](ADMIN-US-248-space-scale-quota-retention.md)
- 前置：[ADMIN-US-212 有权限合并与原子提交](ADMIN-US-212-authorized-atomic-merge.md)
- 前置：[ADMIN-US-235 合并之后的本机落地](ADMIN-US-235-after-merge-local-landing.md)
- 平台能力：[US-306 工作树与提交操作](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)
- 平台能力：[US-319 导入远端提交：保留提交身份并快进分支头](../../../../requirements/stories/collaboration/US-319-remote-commit-import.md)
