---
id: ADMIN-US-277
title: 变更请求照 GitHub 的拉取请求：列表 /pulls、详情 /pull/:id 分三个页签，分支页可以新建变更请求
status: In Progress
priority: High
epic: ADMIN-EPIC-008
created: 2026-12-08
updated: 2026-12-08
tags: [admin, change-request, review, branches, github, collaboration]
dependsOn: [ADMIN-US-253, ADMIN-US-262, ADMIN-US-263, ADMIN-US-265, ADMIN-US-276]
capabilities: []
---

# 用户故事：变更请求照 GitHub 的拉取请求：列表 /pulls、详情 /pull/:id 分三个页签，分支页可以新建变更请求

## 作为/我想要/以便

**作为** 发起、审核与合并变更请求的成员
**我想要** 变更请求像 GitHub 的拉取请求那样有一个列表页和一个分页签的详情页，地址也是 `/pulls` 与 `/pull/:id`，并且在分支页上就能为一条分支新建变更请求
**以便** 用熟悉的方式先扫一眼哪些还开着、再进到一条里按对话、版本、改动分开看，不用离开分支页去找送审入口

## 背景

- 依据 [D-33](../../decisions.md#d-33变更请求照-github-的拉取请求改版列表-pulls-与详情-pullid-分三个页签分支页可以新建变更请求)（2026-12-08 产品负责人提出并拍板）。参照物：GitHub 的拉取请求列表（https://github.com/aiao-io/rxdb/pulls）、详情（https://github.com/aiao-io/rxdb/pull/267）与 branches 页（https://github.com/aiao-io/rxdb/branches）。
- 规则、权限、命令与数据不变，只改呈现、地址与入口位置。协作界面是协作包里写一份的原生 DOM，三端同时生效；按 [D-30](../../decisions.md#d-30本轮收口只以-react-端验收angular-与-vue-不作为放行条件) 只在 React 上验收。
- 本故事接替：[ADMIN-US-263](ADMIN-US-263-single-screen-review-merge-checklist.md) AC#1 里「一屏、没有页签」（清单、批准、合并、离线与改动上评论的规则不变，只是分在三个页签里）；[ADMIN-US-265](ADMIN-US-265-review-inbox-notifications-presence-in-shell.md) AC#2 的三组照旧，按钮组挪到列表的表头。原 AC 旁写明接替关系。
- 旧地址：产品没上线，`/changes` 与 `/changes/:id` 不留重定向（[D-31](../../decisions.md#d-31首发无需旧版本升级)）。

## 范围边界

### In Scope

- 地址：列表 `/pulls`（状态与分组写在查询里），详情 `/pull/:id`（页签写在查询里）；侧栏、面包屑与外壳页签在详情页上仍认「变更请求」；站内所有指向变更请求的链接（通知、概览、审计、主动作、我的修改、分支页）改用新地址
- 列表页照 GitHub 的 Pull requests：标题与「新建变更请求」、搜索框、状态切换（打开 / 已关闭）、三组、每行的图标、标题链接与说明
- 详情页照 GitHub 的拉取请求页：页头、三个页签（对话、版本、改动）、对话页签的时间线（讨论与审核结论）、合并框、评论框与右侧栏
- 分支页「变更请求」一列的「新建变更请求」，列表页头的「新建变更请求」（先选分支）

### Out of Scope

- GitHub 的检查页签（Checks）：工作台没有 CI，检查结果在合并框与改动里
- 变更请求的编号（`#267`）与发起时间：变更请求的行里没有这两样，要另改服务端的读取
- 列表的标签、里程碑、指派人与排序：工作台没有这些概念
- 旧地址 `/changes` 的重定向（产品没上线）

## 验收标准

| #   | 前置条件                                                                                             | 操作                                                                                                                                      | 预期结果                                                                                                                                                                                                                                                                                                                                                                                                                                       | 状态 |
| --- | ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | 工作台里有一条审核中、一条已合并的变更请求；视口宽 1280 像素                                          | 点侧栏「变更请求」；在表头点「已关闭」；在搜索框输入一条的标题                                                                            | 地址是 `/pulls`；页头是标题「变更请求」与「新建变更请求」，下面是搜索框与带表头的框：表头左边「打开 1」「已关闭 1」（缺省打开的），右边是全部、我发起的、待我审核三组；每行是按状态着色的图标、标题链接与一行说明（状态、谁发起、哪条分支合并进主干）。点「已关闭」后地址是 `/pulls?state=closed`，只列已合并的那一条；搜索只留标题对得上的行                                                                                        | ⬜   |
| 2   | 同 AC#1                                                                                              | 点审核中那一条的标题                                                                                                                      | 地址是 `/pull/<标识>`；侧栏仍高亮「变更请求」，外壳页签与面包屑写「变更请求」；页头是标题与状态操作，下面一行是「待审核」胶囊与「〈发起人〉请求把〈分支〉合并进主干 · 修订 N」；有对话、版本、改动三个页签，停在对话：说明、讨论与审核结论的时间线、合并条件清单（批准、退回修改与合并在这里）、评论框，右侧栏是审核者、分支、通知订阅与参与者                                                                                    | ⬜   |
| 3   | 同 AC#2，合并预览有 1 项检查不通过                                                                   | 切到改动页签；切到版本页签；浏览器后退；刷新；回到对话页签点合并条件清单上那项检查的「在改动里查看」                                      | 改动页签的地址是 `/pull/<标识>?tab=files`，是差异表（检查结果就地标出、行上可以评论），版本页签是 `?tab=commits`，列出来源分支上的版本；后退回到上一个页签，刷新停在同一个页签；外壳的页签栏没有因为换页签多出页签；「在改动里查看」切到改动页签并高亮那一处                                                                                                                                                                        | ⬜   |
| 4   | 主干保护为无需审核；编辑者名下有一条已推送、没有变更请求的分支 B，一条仅在此设备的分支 A；同事有已推送的分支 | 打开分支页；对 B 点「变更请求」一列里的「新建变更请求」并确认；离线时再看                                                                | B 的「变更请求」一列有「新建变更请求」，A 与同事的分支没有；点开是送审对话框，写作请求合并、标题预填分支名；确认之后进入新的 `/pull/<标识>`，回到分支页时那一列是这条变更请求的状态；离线时按钮保留、停用并读出需要联网                                                                                                                                                                                                                  | ⬜   |
| 5   | 编辑者名下有一条已推送、没有进行中变更请求的分支；另一个账号名下没有这样的分支                        | 在列表页点「新建变更请求」并选那条分支、确认；换另一个账号再点                                                                            | 对话框列出可以新建的分支，选一条后是送审对话框，确认后进入新的变更请求；没有可选的分支时写明原因，给出「打开分支页」                                                                                                                                                                                                                                                                                                                         | ⬜   |
| 6   | 有一条被提及的通知、概览有待我审核、审计里有一次合并                                                 | 点通知；点概览的「待我审核」；点审计合并追溯里的「打开变更请求」；打开 `/changes` 与 `/notifications`                                  | 通知进入 `/pull/<标识>?thread=<讨论>` 并定位到那条讨论；概览进入 `/pulls?group=review`；审计进入 `/pull/<标识>`；`/changes` 不再是工作台页面、回到第一页，`/notifications` 转到 `/pulls`                                                                                                                                                                                                                                                    | ⬜   |
| 7   | 视口宽 390 与 760 像素（外壳的移动端判定）                                                           | 打开列表页与详情页的三个页签                                                                                                              | 列表行折行显示，详情的右侧栏排在对话之后，页签放不下时可横向滚动；页面都不出现横向滚动                                                                                                                                                                                                                                                                                                                                                         | ⬜   |
| 8   | 三端（Angular / React / Vue），中文与英文                                                            | 运行上述用例                                                                                                                              | 文案都经词条表翻译、没有停用说法（ADMIN-US-228），testid 与结果一致；按 D-30 只在 React 上验收                                                                                                                                                                                                                                                                                                                                               | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

## 技术笔记

- 地址：`client/change-request-path.ts`（`changeRequestsPath()`、`changeRequestPath()` 与读查询的三个函数），路由清单 `client/space-directory.ts` 的 `pulls` 与 `pull/:id` 两段（分区 `pulls`，菜单项带 `aliases: ['pull']`）；三端的 `workbench-menu` 把别名交给外壳（平台 `@aiao/rxdb-admin` 的 `MenuNode.aliases`，`findMenuPath()` 按路由与别名里最长的前缀匹配）。协作界面的 `mount.ts` 按地址给出列表的状态与分组、详情的页签，界面里换了它们由 `reconcileRoute()` 把地址带过去。离线外壳 `public/collaboration-sw.js` 的工作台段换成 `pulls`、`pull`。
- 列表与详情：`client/pr-view.ts`（列表页、详情页头、三个页签、右侧栏与时间线）；「新建变更请求」的判定与执行在 `client/new-request.ts`（`newRequestOf()` 用 `submission.ts` 的 `mainActionOf()`，执行是送审对话框加 `sendSubmit()`，变更请求页上升级前未送审那一条的「送审」也走它）。
- 分支页：`client/branch-list.ts` 的行多 `newRequest`，`branch-cells.ts` 的 `requestCell()` 画「新建变更请求」，`branches-view.ts` 接上，数据来源 `branch-management.ts` 的 `newRequest()`。

## 实现文件

- `rxdb-admin-template/packages/collaboration/src/client/pr-view.ts`、`new-request.ts`、`change-request-path.ts`、`space-directory.ts`、`mount.ts`
- `rxdb-admin-template/packages/collaboration/src/client/branch-list.ts`、`branch-cells.ts`、`branches-view.ts`、`branch-management.ts`
- `rxdb-admin-template/packages/collaboration/src/client/main-action.ts`、`my-changes.ts`、`notification-bell.ts`、`audit-view.ts`、`workbench-dashboard.ts`（链接改用新地址）
- `rxdb-admin-template/packages/collaboration/public/collaboration-sw.js`、`src/space-features.ts`（`create-change-request` 登记 `branch-row-new-request`、`pulls-new`）、`src/messages.ts`、`src/client/icons.ts`
- `packages/rxdb-admin/src/layout/menu.ts`（`MenuNode.aliases`），三端 `rxdb-admin-template/apps/*/src/app/shell/workbench-menu.*`

## References

- [D-33](../../decisions.md#d-33变更请求照-github-的拉取请求改版列表-pulls-与详情-pullid-分三个页签分支页可以新建变更请求)
