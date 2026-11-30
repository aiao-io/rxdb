---
id: ADMIN-EPIC-009
status: Backlog
startDate: TBD
targetDate: TBD
owner: jimmy
---

# 主干保护与审核精简

## 愿景

小团队推送即生效，严肃数据走审核；作者一步送审，审核者一屏完成。

## 为什么单列一个 Epic

改动服务端审核与合并语义，需要独立安全评审：发现登记在仓库根 `requirements/reviews/admin-collaboration/`，评审范围、快照与结论写进各故事的验收证据，有未关闭的发现不合入。直接推送以 ADMIN-US-226 的 V5、V6 与 ADMIN-US-248 的规模复测都在预算内为前提，不达标时 ADMIN-US-261 不进入本轮。方案与分阶段顺序见[计划](../plans/sync-workbench-redesign-tasks.md)，规则见 [D-19](../decisions.md#d-19审核绑定与合并权不被便捷入口放宽) 与[共享契约](../collaboration-contract.md#下一版规则)的 C04～C06、C10。

## 目标

- [ ] 直接推送空间里有合并权的成员推送即进入主干，自己的命名分支一步合并到主干（[ADMIN-US-261](../stories/collaboration/ADMIN-US-261-direct-push-to-main.md)）
- [ ] 作者一步送审或请求合并，合并预览随送审与上传生成、主干前进后惰性重算（[ADMIN-US-262](../stories/collaboration/ADMIN-US-262-one-step-submit-request-merge.md)）
- [ ] 审核者一屏完成：合并条件清单、批准并合并、自动合并，批准由服务端归入阶段（[ADMIN-US-263](../stories/collaboration/ADMIN-US-263-single-screen-review-merge-checklist.md)）
- [ ] 按空间决定主干无冲突前进后是否保留已有批准；默认关闭，接替与策略修订之后不适用（[ADMIN-US-264](../stories/collaboration/ADMIN-US-264-keep-approvals-on-clean-advance.md)）
- [ ] 变更请求收件箱、通知铃铛与在线成员进入外壳（[ADMIN-US-265](../stories/collaboration/ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)）

## 故事

本清单只列范围，状态见 [status-overview](../status-overview.md)。

- [ADMIN-US-261 直接推送到主干](../stories/collaboration/ADMIN-US-261-direct-push-to-main.md) (High)
- [ADMIN-US-262 一步送审与请求合并](../stories/collaboration/ADMIN-US-262-one-step-submit-request-merge.md) (High)
- [ADMIN-US-263 审核一屏完成：合并条件清单、批准并合并与自动合并](../stories/collaboration/ADMIN-US-263-single-screen-review-merge-checklist.md) (High)
- [ADMIN-US-264 主干无冲突前进时保留已有批准（空间开关）](../stories/collaboration/ADMIN-US-264-keep-approvals-on-clean-advance.md) (Low)
- [ADMIN-US-265 变更请求收件箱、通知与在线成员进入外壳](../stories/collaboration/ADMIN-US-265-review-inbox-notifications-presence-in-shell.md) (Medium)

## 非目标

- 放宽服务端权威合并
- 取消不可变合并预览
- 指派与看板
- 批量审核与定时合并
- 邮件、短信与移动推送
