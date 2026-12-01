---
id: ADMIN-EPIC-007
status: In Progress
startDate: TBD
targetDate: TBD
owner: jimmy
---

# 空间与按角色显隐

## 愿景

团队数据用完整外壳工作台浏览与编辑；不同角色看到不同的菜单、页面与按钮，并知道为什么。

## 为什么单列一个 Epic

涉及外壳路由、三端装配与服务端建空间路径，风险在数据面与权限。空间路由以 ADMIN-US-226 的 V1（三端实体页能在路由子树里换绑到空间库）通过为前提。自助建空间放宽了专用角色不能新建工作区的最小权限，邀请落地卡片的预览是第一个对非成员开放的读面，两者同批过独立安全评审：发现登记在仓库根 `requirements/reviews/admin-collaboration/`，评审范围、所评提交与逐项结论（含「通过」）写进验证记录 `plans/space-self-serve-security-review.md`，故事的验收证据链接它，有未关闭的发现不合入。方案与分阶段顺序见[计划](../plans/sync-workbench-redesign-tasks.md)，规则见 [D-17、D-18、D-21](../decisions.md#d-14单一数据通道) 与[共享契约](../collaboration-contract.md#下一版规则)的 C08。

## 目标

- [ ] 团队空间进入外壳路由，用完整实体页浏览与编辑；切换器从阶段 1 起显示我在每个空间的角色；首次载入有进度、离线可浏览，本机数据只经显式导入进入空间；没有空间或空间为空时有引导（[ADMIN-US-237](../stories/collaboration/ADMIN-US-237-space-switcher-routes-restore.md)、[ADMIN-US-238](../stories/collaboration/ADMIN-US-238-team-space-entity-pages.md)、[ADMIN-US-239](../stories/collaboration/ADMIN-US-239-first-load-offline-import-local.md)、[ADMIN-US-240](../stories/collaboration/ADMIN-US-240-first-use-guidance-empty-states.md)）
- [ ] 角色预设取代六项复选，成员表与账号菜单显示角色；一张功能权限表驱动三端的菜单、路由与入口（[ADMIN-US-241](../stories/collaboration/ADMIN-US-241-role-presets-member-management.md)、[ADMIN-US-242](../stories/collaboration/ADMIN-US-242-role-based-visibility.md)）
- [ ] 管理员在一个设置页决定修改怎样进入主干（[ADMIN-US-243](../stories/collaboration/ADMIN-US-243-space-settings-protection-stages.md)）
- [ ] 自助创建团队空间，改名、归档、恢复与退出；按角色邀请同事，受邀人在落地卡片上加入或拒绝（[ADMIN-US-244](../stories/collaboration/ADMIN-US-244-self-serve-team-space-lifecycle.md)、[ADMIN-US-271](../stories/collaboration/ADMIN-US-271-space-rename-archive-restore.md)、[ADMIN-US-272](../stories/collaboration/ADMIN-US-272-leave-space-succession.md)、[ADMIN-US-245](../stories/collaboration/ADMIN-US-245-role-based-invite-landing-card.md)）
- [ ] 审计、规模与配额、实体接入各有归属（[ADMIN-US-259](../stories/collaboration/ADMIN-US-259-space-audit-log.md)、[ADMIN-US-248](../stories/collaboration/ADMIN-US-248-space-scale-quota-retention.md)、[ADMIN-US-246](../stories/collaboration/ADMIN-US-246-entity-space-declaration-schema-rollout.md)）
- [ ] 团队空间有搜索、概览与命令面板；以 ADMIN-US-226 的 V8 通过为开工前提，不通过时标为 Blocked，侧栏不出现概览与搜索（[ADMIN-US-247](../stories/collaboration/ADMIN-US-247-team-space-search-dashboard.md)）

## 故事

本清单只列范围，状态见 [status-overview](../status-overview.md)。

- [ADMIN-US-237 空间切换器、空间路由与上下文恢复](../stories/collaboration/ADMIN-US-237-space-switcher-routes-restore.md) (High)
- [ADMIN-US-238 团队空间的实体页](../stories/collaboration/ADMIN-US-238-team-space-entity-pages.md) (High)
- [ADMIN-US-239 首次载入、离线浏览与从本机数据导入](../stories/collaboration/ADMIN-US-239-first-load-offline-import-local.md) (Medium)
- [ADMIN-US-240 首次使用引导与空态](../stories/collaboration/ADMIN-US-240-first-use-guidance-empty-states.md) (Medium)
- [ADMIN-US-241 角色预设与成员管理](../stories/collaboration/ADMIN-US-241-role-presets-member-management.md) (High)
- [ADMIN-US-242 按角色显隐：菜单、路由、顶栏与页面入口同一口径](../stories/collaboration/ADMIN-US-242-role-based-visibility.md) (High)
- [ADMIN-US-243 空间设置：主干保护与审批阶段配置](../stories/collaboration/ADMIN-US-243-space-settings-protection-stages.md) (High)
- [ADMIN-US-244 自助创建团队空间](../stories/collaboration/ADMIN-US-244-self-serve-team-space-lifecycle.md) (High)
- [ADMIN-US-245 邀请：按角色、落地卡片一键加入](../stories/collaboration/ADMIN-US-245-role-based-invite-landing-card.md) (Medium)
- [ADMIN-US-246 实体接入空间：声明、启动期校验与数据模式升级](../stories/collaboration/ADMIN-US-246-entity-space-declaration-schema-rollout.md) (Medium)
- [ADMIN-US-247 团队空间的搜索、概览与命令面板](../stories/collaboration/ADMIN-US-247-team-space-search-dashboard.md) (Medium)
- [ADMIN-US-248 空间规模、配额与保留](../stories/collaboration/ADMIN-US-248-space-scale-quota-retention.md) (High)
- [ADMIN-US-259 空间审计日志](../stories/collaboration/ADMIN-US-259-space-audit-log.md) (Medium)
- [ADMIN-US-271 空间改名、归档与恢复](../stories/collaboration/ADMIN-US-271-space-rename-archive-restore.md) (Medium)
- [ADMIN-US-272 退出空间与接任](../stories/collaboration/ADMIN-US-272-leave-space-succession.md) (High)

## 非目标

- 实体级、行级或字段级读隔离
- 访客与匿名身份
- 组织层级与跨空间共享
- 私有分支开关
- 空间的永久删除
- 跨空间导入与跨空间搜索
- 系统代发邀请邮件
