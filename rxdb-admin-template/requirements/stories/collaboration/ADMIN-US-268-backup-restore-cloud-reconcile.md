---
id: ADMIN-US-268
title: 备份恢复与云端对账
status: Backlog
priority: Low
epic: ADMIN-EPIC-010
created: 2026-11-29
updated: 2026-11-29
tags: [admin, backup, restore, sync, collaboration]
dependsOn: [ADMIN-US-267, ADMIN-US-236]
capabilities: [rxdb:US-217, rxdb:US-040]
---

# 用户故事：备份恢复与云端对账

## 作为/我想要/以便

**作为** 用备份文件恢复数据的用户
**我想要** 恢复之后与云端有明确的对账步骤
**以便** 备份里的旧数据不会把云端的新数据冲掉

## 背景

- 交付阶段：阶段 8，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-010](../../epics/ADMIN-EPIC-010.md)。
- 承接的旧验收：ADMIN-US-222 AC#7（扩展为空间副本）。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。

## 范围边界

### In Scope

- 导出空间的本机副本（含本机分支记录）
- 只恢复到空副本、只恢复本账号的备份
- 恢复后先拉取再允许推送
- 分叉处置

### Out of Scope

- 云端快照与定时备份
- 跨账号迁移

## 验收标准

| #   | 前置条件                           | 操作             | 预期结果                                                                                   | 状态 |
| --- | ---------------------------------- | ---------------- | ------------------------------------------------------------------------------------------ | ---- |
| 1   | 任一空间                           | 打开备份页并导出 | 说明云端同步不能替代备份；导出含未推送内容与本机分支记录                                   | ⬜   |
| 2   | 本账号的备份与空的本机副本         | 恢复             | 成功；完成一次拉取前推送停用并写明原因                                                     | ⬜   |
| 3   | 恢复并完成拉取                     | 查看同步中心     | 备份里未推送的修改仍是未推送修改，分支名称与状态按云端重建；云端同一分支已前进的按分叉处置 | ⬜   |
| 4   | 另一个账号的备份；或已有数据的副本 | 恢复             | 均被拒并说明原因                                                                           | ⬜   |
| 5   | 三端                               | 运行同一份用例   | 结果一致                                                                                   | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

- 平台缺口「working-tree 库的备份恢复组合验收」：启用提交能力的库做备份恢复在 Admin 没有任何验收。 平台交付前：团队与个人空间不提供备份恢复，备份页说明以云端为准，ADMIN-US-268 保持 Blocked。

## 实现文件

- 待实现时登记。

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)
- 前置：[ADMIN-US-267 旧本机数据搬入个人空间与工作台库下线](ADMIN-US-267-migrate-local-data-into-personal-space.md)
- 前置：[ADMIN-US-236 本机副本自检与修复](ADMIN-US-236-local-copy-self-check-repair.md)
- 平台能力：[US-217 本地数据库一致性备份与恢复](../../../../requirements/stories/adapter/US-217-local-database-backup-restore.md)
- 平台能力：[US-040 恢复归档时核对身份绑定：别的身份的备份恢复不进当前身份的库，没有绑定的旧备份照常恢复](../../../../requirements/stories/core/US-040-restore-identity-binding.md)
