---
id: ADMIN-US-240
title: 首次使用引导与空态
status: Backlog
priority: Medium
epic: ADMIN-EPIC-007
created: 2026-11-29
updated: 2026-11-29
tags: [admin, space, onboarding, collaboration]
dependsOn: [ADMIN-US-237, ADMIN-US-249]
capabilities: []
---

# 用户故事：首次使用引导与空态

## 作为/我想要/以便

**作为** 第一次使用团队空间的成员
**我想要** 在还没有空间、空间里还没有数据、第一次保存、第一次推送和第一次拉取时，各得到一句解释
**以便** 不看文档也知道修改在哪、谁能看到、下一步做什么

## 背景

- 交付阶段：阶段 3，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)。不承接旧验收。
- 现状：没有任何引导。没有空间的账号只看到一句「暂无可访问团队，请接受邀请。登录不会自动成为管理员。」（`client/team-picker.ts`）；实体列表为空时只有平台 `EntityList` 的「暂无数据」，没有下一步的动作；每次操作的结果是一条可关闭的提示，只说成没成功。
- 新模型让用户同时面对空间、分支、修改、推送、拉取几个新概念。阶段 1～2 的界面只在出错时解释（需要处理条目、停用原因）；一切正常的第一次没有人解释「保存之后修改在哪」「推送之后谁能看到」「拉取回来的是什么」。
- 本故事不新增页面流程，只在前序故事已有的落点上加说明：空间列表页（[ADMIN-US-237](ADMIN-US-237-space-switcher-routes-restore.md)）、实体页及其上方的上下文区（[ADMIN-US-238](ADMIN-US-238-team-space-entity-pages.md)、[ADMIN-US-249](ADMIN-US-249-working-branch-and-branch-chip.md)）、推送与拉取的结果提示（[ADMIN-US-229](ADMIN-US-229-explicit-push.md)、[ADMIN-US-230](ADMIN-US-230-explicit-pull-visible.md)）。引导页上的两个入口分别通向创建向导（[ADMIN-US-244](ADMIN-US-244-self-serve-team-space-lifecycle.md)）与接受邀请（[ADMIN-US-245](ADMIN-US-245-role-based-invite-landing-card.md)）。
- 说明的内容以契约 C07 的状态表为准：修改（未推送）只在此设备；已推送的版本空间内有查看权的成员可读（C09、D-24）；进入主干后其他成员拉取可见。见[下一版规则](../../collaboration-contract.md#下一版规则)与 [D-14～D-24](../../decisions.md#d-14单一数据通道)。

## 范围边界

### In Scope

- 没有任何空间时的引导页：一句话说明空间是什么，给出「创建团队空间…」与「接受邀请…」；部署未开放自助创建时改为说明需联系管理员
- 空的空间：实体页的空态，按有没有编辑权给出不同的说明；有编辑权时带「从本机数据导入…」
- 三条首次说明：第一次保存修改、第一次推送成功、第一次拉取到新版本
- 说明可关闭，关闭后不再出现；按账号记在此设备
- 说明不打断操作：不是对话框，不抢焦点，读屏可读

### Out of Scope

- 交互式教程、分步高亮、演示数据与示例空间：不做
- 创建向导本身（[ADMIN-US-244](ADMIN-US-244-self-serve-team-space-lifecycle.md)）、邀请落地卡片（[ADMIN-US-245](ADMIN-US-245-role-based-invite-landing-card.md)）、五个角色的一句话说明（[ADMIN-US-241](ADMIN-US-241-role-presets-member-management.md)）
- 出错路径的解释：停用原因（[ADMIN-US-227](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)）、需要处理条目（[ADMIN-US-232](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)）、被移出或降权的说明条（[ADMIN-US-233](ADMIN-US-233-permission-change-feedback.md)）
- 推送确认条上「谁能看到」的说明（[ADMIN-US-229](ADMIN-US-229-explicit-push.md)）；本故事的首次推送说明出现在推送成功之后
- 直接推送空间里停在主干位置时的说明文案（[ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md)，阶段 4，沿用本故事的机制）
- 本机数据路由的开始页：不变
- 跨设备记住「已看过」、重新显示已关闭说明的入口：不在本轮

## 验收标准

| #   | 前置条件                                                                               | 操作                                                                                     | 预期结果                                                                                                                                                                                                                                                        | 状态 |
| --- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 账号没有任何团队空间（新账号，或已被移出全部空间）；部署分两种：已开放自助创建、未开放 | 登录后打开空间列表页；再分别从空间切换器与旧地址 /collaboration 进入                     | 三个入口到同一张引导页，一句话说明空间是什么。已开放时给出「创建团队空间…」与「接受邀请…」，分别进入创建向导与接受邀请；未开放时只有「接受邀请…」，并写明创建空间需联系管理员。只用键盘可以到达并触发。页面不显示任何团队数据，账号没有自动成为任何空间的管理员 | ⬜   |
| 2   | 刚进入一个主干没有任何记录的空间；编辑者与只读成员各一次                               | 打开任一实体页；编辑者随后新增并保存一条记录；再用筛选让列表没有结果                     | 编辑者看到的空态写明这个空间还没有数据，可以用列表的新增入口直接录入，也可以点空态里的「从本机数据导入…」打开导入预览；只读成员看到的空态写明暂无数据、有编辑权的成员可以添加，没有动作。保存第一条记录后空态消失；因筛选而没有结果时不显示这个空态             | ⬜   |
| 3   | 有编辑权，空间需要审核；此账号在此设备没有关闭过首次保存的说明                         | 保存第一条修改；不关闭说明，再保存一条；点「知道了」；之后再保存、刷新、到另一个空间保存 | 第一次保存后，实体页上方出现一句说明：修改已保存在此设备的一条分支上（顶栏的分支芯片显示它的名字），推送之前只有我能看到。没关闭时再次保存，说明仍在；点「知道了」后消失，此后在任何空间保存都不再出现                                                          | ⬜   |
| 4   | 同上；没有关闭过首次推送的说明                                                         | 让一次推送失败；再推送成功                                                               | 失败的那次不出现说明，也不算已看过。成功的那次，结果提示里多一句：已推送到云端的同一条分支，空间成员现在可以看到，合并进主干后才成为正式数据。关闭后不再出现                                                                                                    | ⬜   |
| 5   | 任一角色；没有关闭过首次拉取的说明                                                     | 先在 ↓0 时点一次拉取；待云端主干有新版本后再拉取                                         | ↓0 的那次只显示已是最新，不出现说明。有版本落地的那次，结果提示里多一句：这些是已进入主干的修改，拉取不会覆盖我未推送的修改。关闭后不再出现                                                                                                                     | ⬜   |
| 6   | 账号甲在此设备关闭了三条说明                                                           | 同一设备换账号乙登录并做同样的操作；换回甲再做一遍；甲在另一个浏览器里登录再做一遍       | 乙三条各看到一次；甲在此设备一条也不再看到；甲在另一个浏览器里会各再看到一次                                                                                                                                                                                    | ⬜   |
| 7   | 任一条说明正在显示；视口宽 1280 与 760 像素各一次                                      | 只用键盘与读屏操作，并在说明出现时继续在表单里输入                                       | 读屏读出说明一次，Tab 可以到达「知道了」；说明出现时焦点留在原处，正在输入的内容不受影响；两种宽度下说明都不遮挡同步组与表单的保存按钮                                                                                                                          | ⬜   |
| 8   | 三端                                                                                   | 以 Angular、React、Vue 三个应用为目标运行同一份用例，界面语言中文与英文各一遍            | 引导页、空态与三条说明的文案、出现时机与 testid 一致                                                                                                                                                                                                            | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

本节路径省略前缀 `rxdb-admin-template/`；`client/` 指 `packages/collaboration/src/client/`。

**记忆**

- 已关闭的说明记在 `localStorage`，按用户分键，值是说明标识的集合（首次保存、首次推送、首次拉取）。不进空间库：它与空间无关，也不该随推送上云。不进服务端：不新增命令。不用外壳偏好：偏好前缀 `aiao.workbench` 是设备共用的（[ADMIN-US-222](ADMIN-US-222-identity-bound-local-databases.md) 的技术笔记），会让换账号后看不到说明。
- 「第一次」的判定是「此账号在此设备没有关闭过」，不读历史。清浏览器数据或换设备后会再出现一次，AC#6 按此验收。
- 每次要显示之前现读一次，所以另一个标签页关闭过的说明，本页之后也不再出现。

**触发点**

- 都挂在 [ADMIN-US-227](ADMIN-US-227-sync-workbench-kernel-bindings-header.md) 内核的状态变化上，不在各页面里分别判断。
- 首次保存：当前位置的 ↑N 从 0 变为正。此时 ADMIN-US-249 让工作分支得到名字，说明里提到顶栏的分支芯片。
- 首次推送：一轮推送结束且成功（内核的最近一轮结果）。失败、被停用原因拦下、取消确认条都不触发。
- 首次拉取：一轮拉取结束、成功，且落地的版本数大于 0。↓0 时的检查不触发。
- 只读成员没有保存与推送，只会遇到首次拉取。

**落点**

- 首次保存的说明是一条非模态提示，协作包里的一份原生 DOM，挂在空间布局的上下文区（ADMIN-US-238），紧挨 ADMIN-US-249 的上下文条。上下文条常驻说明修改去哪；这条说明只在第一次解释「保存不等于推送」。
- 首次推送与首次拉取的说明追加在 ADMIN-US-227 同步组的结果提示（`sync-result`）里，同一个活动区域只播报一次，不另起一处。
- 说明用 `role="status"`，不调用 `focus()`，不用对话框。标识：`hint-first-save`、`hint-first-push`、`hint-first-pull`，关闭按钮 `hint-dismiss`。
- 直接推送空间里有合并权的成员停在主干位置（ADMIN-US-261，阶段 4）时，保存与推送的去向不同，文案不能照搬。本故事交付时只有「在分支上」一种情形；ADMIN-US-261 在同一机制上补主干位置的文案。

**引导页**

- ADMIN-US-237 的空间列表页在没有任何空间时显示一句空态（沿用 `client/team-picker.ts` 的 `emptyState()`）。本故事把它换成引导页，标识 `onboarding-empty-spaces`：说明、两个入口、未开放时的替代文字。被移出全部空间的账号落到同一页；移出的原因说明条归 ADMIN-US-233，两者可以同时出现。
- 是否开放自助创建，由 ADMIN-US-244 给出的公开信号决定。公开配置（`/collaboration-api/config`）今天只有 `supabaseUrl`、`supabaseKey` 两项（`client/session.ts` 的 `AuthConfig`），字段由 ADMIN-US-244 增加，本故事只读取。离线时用缓存的那份。
- 「接受邀请…」沿用空间列表页现有的入口；ADMIN-US-245 交付落地卡片后指向它。

**空态**

- 平台 `EntityList` 的空列表只显示「暂无数据」（`rxdb-model` 的 `common.noData`），没有可注入动作的位置。空间实体页的页面壳（ADMIN-US-238）在该实体一条记录都没有时，在列表上方渲染产品空态，标识 `space-empty-state`。判定用该实体不带条件的记录数（三端 rxdb 绑定的 `useCount`），所以因筛选而没有结果时不会出现。
- 新增仍用 `EntityList` 自己的新增入口：列表没有从外部打开新增表单的入参，空态只用文字指向它，不另写表单，也不模拟点击。「从本机数据导入…」是空态里的按钮，调 [ADMIN-US-239](ADMIN-US-239-first-load-offline-import-local.md) 的入口。
- 空态不预先查询本机数据有没有可导入的记录：查询会连接本机数据库，而备份恢复要求先于连接（恢复只接受尚未连接的库）。有没有可导入的记录由导入预览回答。
- 有没有编辑权读 ADMIN-US-227 的 `useSpaceAccess()`。授权未知时按没有编辑权显示，并沿用平台「还没取到授权」的提示条。

**文案与三端对称**

- 说明条、引导页是协作包里的一份原生 DOM，词条进 `messages.ts`（中文与英文），受 [ADMIN-US-228](ADMIN-US-228-terminology-switch-e2e-migration.md) 的停用词门禁约束。实体页空态各端原生，词条在各端的 `i18n/page-messages.ts`，键名与文案三端相同。
- 每条说明一句话，不超过 60 个汉字，用计划「用户词汇」里的词。
- 浏览器用例一份，放在 ADMIN-US-225 的三端外壳用例目录；AC#4 的失败推送用共享助手让命令入口返回错误。
- 不新增服务端命令，不依赖平台新能力。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/client/hints.ts`（新增）—— 说明的记忆、触发判定与原生 DOM。
- `rxdb-admin-template/packages/collaboration/src/client/team-picker.ts` —— 没有空间时的空态换成引导页。
- `rxdb-admin-template/packages/collaboration/src/client/sync-group.ts`（ADMIN-US-227 新增）—— 结果提示里追加首次推送与首次拉取的说明。
- `rxdb-admin-template/packages/collaboration/src/client/session.ts` —— 读取公开配置里是否开放自助创建（字段由 ADMIN-US-244 增加）。
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 引导页与三条说明的中英文词条。
- `rxdb-admin-template/apps/react/src/app/pages/entity-list-page.tsx`、`rxdb-admin-template/apps/angular/src/app/pages/entity-list-page.ts`、`rxdb-admin-template/apps/vue/src/app/pages/entity-list-page.vue` —— 空间实体页的空态。
- `rxdb-admin-template/apps/react/src/app/i18n/page-messages.ts` 及 Angular、Vue 的同名文件 —— 空态的词条。
- `rxdb-admin-template/apps/react/src/app/shell/`、`rxdb-admin-template/apps/angular/src/app/shell/`、`rxdb-admin-template/apps/vue/src/app/shell/` —— 空间布局的上下文区承载首次保存的说明。

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)：体验原则、用户词汇
- [协作共享契约](../../collaboration-contract.md)：C07（状态表）、C09（可见性）
- [Admin 产品决策](../../decisions.md)：D-15、D-21、D-24
- [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)
- 前置：[ADMIN-US-237 空间切换器、空间路由与上下文恢复](ADMIN-US-237-space-switcher-routes-restore.md)
- 前置：[ADMIN-US-249 工作分支：保存即有分支与顶栏分支芯片](ADMIN-US-249-working-branch-and-branch-chip.md)
- 落点所在的故事：[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)、[ADMIN-US-229 顶栏显式推送](ADMIN-US-229-explicit-push.md)、[ADMIN-US-230 顶栏显式拉取](ADMIN-US-230-explicit-pull-visible.md)、[ADMIN-US-238 团队空间的实体页](ADMIN-US-238-team-space-entity-pages.md)、[ADMIN-US-239 首次载入、离线浏览与从本机数据导入](ADMIN-US-239-first-load-offline-import-local.md)
- 同阶段：[ADMIN-US-244 自助创建团队空间与空间生命周期](ADMIN-US-244-self-serve-team-space-lifecycle.md)、[ADMIN-US-245 邀请：按角色、落地卡片一键加入](ADMIN-US-245-role-based-invite-landing-card.md)、[ADMIN-US-241 角色预设与成员管理](ADMIN-US-241-role-presets-member-management.md)、[ADMIN-US-233 权限变化的即时反馈](ADMIN-US-233-permission-change-feedback.md)
- 边界相邻：[ADMIN-US-228 术语一次切换与协作用例迁移](ADMIN-US-228-terminology-switch-e2e-migration.md)、[ADMIN-US-261 直接推送到主干](ADMIN-US-261-direct-push-to-main.md)
