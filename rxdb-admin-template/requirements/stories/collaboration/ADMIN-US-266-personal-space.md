---
id: ADMIN-US-266
title: 个人空间：每个账号自带、推送即上云
status: Backlog
priority: Medium
epic: ADMIN-EPIC-010
created: 2026-11-29
updated: 2026-11-29
tags: [admin, space, personal, sync, collaboration]
dependsOn: [ADMIN-US-244, ADMIN-US-261, ADMIN-US-238, ADMIN-US-234, ADMIN-US-248]
capabilities: [rxdb:US-035, rxdb:US-306]
---

# 用户故事：个人空间：每个账号自带、推送即上云

## 作为/我想要/以便

**作为** 登录用户
**我想要** 不用任何人邀请就有一个能上云的空间
**以便** 个人数据换设备不丢，界面和团队一样

## 背景

- 交付阶段：阶段 8，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-010](../../epics/ADMIN-EPIC-010.md)。

## 范围边界

### In Scope

- 首次登录自动拥有（按账号幂等）
- 固定直接推送、本人为管理员
- 读隔离的服务端证明
- 配额与超限提示

### Out of Scope

- 升级为团队空间
- 个人数据走日志同步
- 自动上传旧本机数据

## 验收标准

| #   | 前置条件                             | 操作                         | 预期结果                                                                         | 状态 |
| --- | ------------------------------------ | ---------------------------- | -------------------------------------------------------------------------------- | ---- |
| 1   | 账号首次登录，并在第二台设备再次登录 | 进入应用                     | 自动拥有一个个人空间：只有本人、角色为管理员、主干保护为直接推送；不会出现第二个 | ⬜   |
| 2   | 在个人空间保存并推送                 | 另一台设备同账号拉取         | 看到同样的数据                                                                   | ⬜   |
| 3   | 个人空间                             | 查看成员与设置               | 没有邀请入口，主干保护不可改，并提示需要协作请创建团队空间                       | ⬜   |
| 4   | 另一个账号                           | 经界面查找并直接调用读取接口 | 读不到任何内容                                                                   | ⬜   |
| 5   | 从未联网的设备                       | 打开个人空间                 | 显示首次使用需要联网                                                             | ⬜   |
| 6   | 三端                                 | 运行同一份两设备用例         | 结果一致                                                                         | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

- 服务端：复用 ADMIN-US-244 的定义者函数，按用户加唯一约束；工作区类型列；个人空间配额

## 实现文件

- 待实现时登记。

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)
- 前置：[ADMIN-US-244 自助创建团队空间与空间生命周期](ADMIN-US-244-self-serve-team-space-lifecycle.md)
- 前置：[ADMIN-US-261 直接推送到主干](ADMIN-US-261-direct-push-to-main.md)
- 前置：[ADMIN-US-238 团队空间的实体页](ADMIN-US-238-team-space-entity-pages.md)
- 前置：[ADMIN-US-234 只在此设备的内容：退出拦截、导出与移除](ADMIN-US-234-device-only-content-protection.md)
- 前置：[ADMIN-US-248 空间规模、配额与保留](ADMIN-US-248-space-scale-quota-retention.md)
- 平台能力：[US-035 每个身份一个本地库：打开时核对身份，换账号不混数据](../../../../requirements/stories/core/US-035-identity-bound-local-database.md)
- 平台能力：[US-306 工作树与提交操作](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)
