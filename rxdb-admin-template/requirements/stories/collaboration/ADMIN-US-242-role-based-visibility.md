---
id: ADMIN-US-242
title: 按角色显隐：菜单、路由、顶栏与页面入口同一口径
status: Backlog
priority: High
epic: ADMIN-EPIC-007
created: 2026-11-29
updated: 2026-11-29
tags: [admin, permission, role, navigation, collaboration]
dependsOn: [ADMIN-US-241, ADMIN-US-237, ADMIN-US-224]
capabilities: [rxdb:US-029, rxdb:US-039, rxdb:US-238]
---

# 用户故事：按角色显隐：菜单、路由、顶栏与页面入口同一口径

## 作为/我想要/以便

**作为** 不同角色的空间成员
**我想要** 只看到我能用的菜单、页面和按钮，用不了的地方告诉我为什么
**以便** 界面不再对所有账号一个样

## 背景

- 交付阶段：阶段 3，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)。
- 承接的旧验收：ADMIN-US-203 AC#7（范围扩到菜单与路由）。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。

## 范围边界

### In Scope

- 功能权限表驱动三端菜单、路由守卫与入口
- 实体菜单与自定义页面可声明所需权限
- 五个账号在三端的逐一断言
- 绕过界面的服务端负例

### Out of Scope

- 实体级、行级、字段级读隔离
- 本机数据页面的权限
- 访客身份

## 验收标准

| #   | 前置条件                                             | 操作                               | 预期结果                                                                                                               | 状态 |
| --- | ---------------------------------------------------- | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 只读成员进入空间                                     | 在三端查看侧栏与顶栏               | 没有成员与设置菜单；推送保留但停用并说明原因；没有新建分支入口                                                         | ⬜   |
| 2   | 审核者、编辑者、合并者、管理员分别进入空间           | 在三端查看                         | 审核者有批准与退回修改、无写入口与合并；编辑者有写入口与推送、无合并与成员页；合并者另有合并入口；管理员另有成员与设置 | ⬜   |
| 3   | 任一账号                                             | 直接打开无权访问的路由             | 显示「无权访问：需要某角色」页面                                                                                       | ⬜   |
| 4   | 在线取到过授权后断网；或从未取到                     | 打开空间                           | 前者显隐与断网前一致；后者写入口全关并提示                                                                             | ⬜   |
| 5   | 只读成员的有效会话                                   | 绕过界面调用推送、合并、改角色命令 | 服务端逐一拒绝，数据无变化                                                                                             | ⬜   |
| 6   | 二次开发者为一个实体菜单与一个自定义页面声明所需权限 | 以不同角色登录三端应用             | 团队空间内按声明显隐，本机数据下照常显示，不需改外壳代码；文档写明这不是数据隔离                                       | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

- 不新增服务端命令，不依赖平台新能力。

## 实现文件

- `rxdb-admin-template/apps/react/src/app/shell/workbench-menu.tsx`
- `rxdb-admin-template/packages/collaboration/src/client/pr-view.ts`

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)
- [协作共享契约](../../collaboration-contract.md)
- 前置：[ADMIN-US-241 角色预设与成员管理](ADMIN-US-241-role-presets-member-management.md)
- 前置：[ADMIN-US-237 空间切换器、空间路由与上下文恢复](ADMIN-US-237-space-switcher-routes-restore.md)
- 前置：[ADMIN-US-224 团队库接入标准 Supabase 适配器：身份核对、成员授权快照与按权限显隐](ADMIN-US-224-team-database-standard-grants.md)
- 平台能力：[US-029 按作用域的成员写权限：实体声明作用域与所需权限，本地写入口快速拒绝，三端按行显隐入口](../../../../requirements/stories/core/US-029-rbac-owner-role-permission.md)
- 平台能力：[US-039 整库一个作用域：库里每一行都属于同一个团队时，实体不带作用域列也能按授权快照判定写入、三端按权限显隐](../../../../requirements/stories/core/US-039-instance-access-scope.md)
- 平台能力：[US-238 Supabase 适配器只接身份与授权：不走日志同步的库不订阅变更频道、不探日志表，服务端只需授权函数](../../../../requirements/stories/adapter/US-238-supabase-adapter-identity-grants-only.md)
