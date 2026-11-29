---
id: ADMIN-US-237
title: 空间切换器、空间路由与上下文恢复
status: Backlog
priority: High
epic: ADMIN-EPIC-007
created: 2026-11-29
updated: 2026-11-29
tags: [admin, space, routing, shell, collaboration]
dependsOn: [ADMIN-US-227, ADMIN-US-202, ADMIN-US-222]
capabilities: [rxdb:US-035, rxdb:US-237]
---

# 用户故事：空间切换器、空间路由与上下文恢复

## 作为/我想要/以便

**作为** 在本机数据和团队空间之间工作的成员
**我想要** 在顶栏切换空间，刷新或点开链接都回到正确的空间、分支和页面
**以便** 团队数据不再藏在协作页里

## 背景

- 交付阶段：阶段 1，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)。
- 承接的旧验收：ADMIN-US-202 AC#2、AC#3；ADMIN-US-204 AC#5；ADMIN-US-206 AC#7。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。

## 范围边界

### In Scope

- 空间切换器
- 含空间标识的路由
- 刷新恢复
- /collaboration 重定向
- 离线外壳接管空间路由
- 无权访问说明页

### Out of Scope

- 自助创建空间（ADMIN-US-244）
- 个人空间（ADMIN-US-266）
- 跨空间搜索

## 验收标准

| #   | 前置条件                                    | 操作                     | 预期结果                                                                            | 状态 |
| --- | ------------------------------------------- | ------------------------ | ----------------------------------------------------------------------------------- | ---- |
| 1   | 账号加入了两个团队空间                      | 打开空间切换器           | 列出本机数据与两个团队空间及我的角色；离线时显示上次缓存并标时间                    | ⬜   |
| 2   | 在空间 A                                    | 切到空间 B               | 侧栏、数据、计数、实时订阅都切到 B；A 的修改保留；A 迟到的回执与通知不影响 B 的页面 | ⬜   |
| 3   | 在某空间的某页面、某条分支上                | 刷新或新开标签页         | 回到同一空间、页面与分支；重新执行会话判定，不借其他标签页的内存越过锁定            | ⬜   |
| 4   | 离线，此设备进入过该空间                    | 冷启动打开空间路由       | 页面可用；本机数据页面的离线行为不变                                                | ⬜   |
| 5   | 旧地址 /collaboration；或无权访问的空间地址 | 打开                     | 前者到上次的团队空间，没有空间时到引导页；后者显示无权访问页且不泄露空间名          | ⬜   |
| 6   | 表单有未保存输入                            | 切换空间                 | 被拦下并定位表单                                                                    | ⬜   |
| 7   | 三端                                        | 运行同一份切换与刷新用例 | 结果一致                                                                            | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

- 协作控制器与团队库由页面级提升为应用级：选定空间即开库。

## 实现文件

- `rxdb-admin-template/apps/*/src/app/shell/`
- `rxdb-admin-template/packages/collaboration/src/client/offline-shell.ts`
- `rxdb-admin-template/packages/collaboration/src/client/mount.ts`

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)
- 前置：[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)
- 前置：[ADMIN-US-202 团队邀请、成员与工作区选择](ADMIN-US-202-team-membership-workspace.md)
- 前置：[ADMIN-US-222 本机库按账号隔离：工作台库与团队库按身份命名并绑定](ADMIN-US-222-identity-bound-local-databases.md)
- 平台能力：[US-035 每个身份一个本地库：打开时核对身份，换账号不混数据](../../../../requirements/stories/core/US-035-identity-bound-local-database.md)
- 平台能力：[US-237 Supabase 会话层：一个客户端负责登录、会话恢复、离线身份与按身份换库，应用不再各写一套](../../../../requirements/stories/adapter/US-237-supabase-session-layer.md)
