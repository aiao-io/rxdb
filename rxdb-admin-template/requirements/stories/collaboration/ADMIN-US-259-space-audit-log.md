---
id: ADMIN-US-259
title: 空间审计日志
status: Backlog
priority: Medium
epic: ADMIN-EPIC-007
created: 2026-11-29
updated: 2026-11-29
tags: [admin, audit, space, traceability, security, collaboration]
dependsOn: [ADMIN-US-213, ADMIN-US-237]
capabilities: []
---

# 用户故事：空间审计日志

## 作为/我想要/以便

**作为** 需要追查「这份数据是谁、什么时候、怎么改成这样」的空间成员与管理员
**我想要** 在空间里有一页审计，用看得懂的话列出谁在何时对什么做了什么，能按类别和人筛选，能从一次合并追到当时的合并预览、批准与合并人
**以便** 出了问题不用读 JSON、不用找开发，自己就能查清

## 背景

- 交付阶段：阶段 5，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)。阶段 5 的出口写明「历史可回看、审计可读」，前半句归 [ADMIN-US-258](ADMIN-US-258-version-history-compare-restore.md)，后半句归本故事。
- 现状（呈现）：审计藏在协作页「历史与审计」分区底部一个默认收起的折叠块里（协作包 `rxdb-admin-template/packages/collaboration/src/` 下的 `client/history-view.ts`，本节其余路径同此前缀）。展开后是四列表格：时间、操作者、动作、详情。动作是命令类型对应的短标签（`client/pr-view.ts` 的 `auditLabels`，不认识的类型原样显示内部名称）；详情是从名称、标题、状态等几个字段里拼出的一行，点开就是整段 JSON。看不出改动前后的值，对象只有内部标识，已不在空间里的操作者显示成一段短标识（`client/format.ts` 的 `personName()`）。
- 现状（数据与读取）：每条改变状态的命令都追加一条审计，详情是整条命令加结果，剔除令牌摘要、邮箱、版本内容与数据模式清单（`server/engine.ts` 的 `auditDetails()`）；订阅与标记通知已读也各记一条。详情里没有变更前的值，例如改角色只有新的权限集合。读取经只读函数 `public.admin_audit_page()`（迁移 `202611180003_audit_archive.sql`），客户端每页 50 条、至多 100 条（`model.ts` 的 `auditPageSize`），只能按变更请求或讨论筛选，不能按动作或操作者筛选；可见范围是空间内有查看权的成员，客户端角色对审计表只有 SELECT。
- 为什么要变：本轮新增了一批要留痕的动作——空间创建与归档、主干保护变更、分支的改名归档删除与移交、接替时的变更请求改指与「覆盖了主干的更新」、直接推送等（契约 C08～C10，见[共享契约的下一版规则](../../collaboration-contract.md#下一版规则)）。它们的价值取决于事后查得到、读得懂。计划的信息架构把「审计」列为侧栏「空间」分组里对全体有查看权成员可见的一页，路由为空间路由下的 audit。
- 承接的旧验收：ADMIN-US-213 AC#2（审计的呈现与入口位置）。从主干版本追到合并预览、最终差异、冲突选择、批准与阻塞处理、规则修订与实际合并人这一承诺不变，由本故事 AC#5 在新页面上重新验收；ADMIN-US-213 AC#6 的跨空间隔离由 AC#8 重申。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。
- 与后续阶段的关系：自动合并与「保留已有批准」开关在阶段 6 才交付（[ADMIN-US-263](ADMIN-US-263-single-screen-review-merge-checklist.md)、[ADMIN-US-264](ADMIN-US-264-keep-approvals-on-clean-advance.md)）。它们的审计文案由各自故事交付时登记，本故事的完备性测试（AC#3）保证不登记就过不了门禁。

## 范围边界

### In Scope

- 侧栏「审计」入口与空间路由下的审计页，对全体有查看权的成员可见
- 可读条目：谁、何时、做了什么、对象名称；有改动的写明改前与改后；技术详情折叠
- 事件文案登记表：覆盖阶段 5 及之前的全部事件类型；未登记类型的兜底呈现与完备性测试
- 按类别与操作者筛选，筛选在服务端执行，分页不漏不重；筛选条件进地址
- 合并与直接推送条目的追溯：变更请求、合并预览、冲突选择、批准与阻塞处理、主干保护修订、合并人、主干版本
- 新事件不刷新即出现；离线时的呈现
- 审计详情补充渲染所需的对象名称与变更前的值（只对新写入的事件）
- 隔离与只读的负例

### Out of Scope

- 导出、外部归档与对接外部审计系统：不在本轮
- 收窄可见范围（例如只让管理员看）：不在本轮；有查看权即可看全部条目
- 修改、删除或重写审计：不提供（ADMIN-US-213 Out of Scope 继续成立）
- 按时间范围跳转与全文搜索：不在本轮
- 审计的归档策略与保留期：已由 ADMIN-US-217 交付；直接推送产生的隐式记录的归档归 [ADMIN-US-248](ADMIN-US-248-space-scale-quota-retention.md)，归档后仍能在本页查到
- 版本历史、版本对比与恢复：[ADMIN-US-258](ADMIN-US-258-version-history-compare-restore.md)；本故事把审计从历史页移出，并从条目链接过去
- 各动作本身及其是否留审计：归产生它的故事（空间创建与归档 [ADMIN-US-244](ADMIN-US-244-self-serve-team-space-lifecycle.md)、主干保护 [ADMIN-US-243](ADMIN-US-243-space-settings-protection-stages.md)、分支管理 [ADMIN-US-253](ADMIN-US-253-branch-management.md)、移交 [ADMIN-US-254](ADMIN-US-254-team-branches-transfer.md)、接替 [ADMIN-US-257](ADMIN-US-257-succeed-reviewed-branch-with-trace.md)、直接推送 [ADMIN-US-261](ADMIN-US-261-direct-push-to-main.md)）；本故事只负责读得懂
- 变更请求页里单个讨论的处理历史：保持在原处，改用同一份登记表的文案
- 侧栏、路由守卫与无权访问页本身：[ADMIN-US-237](ADMIN-US-237-space-switcher-routes-restore.md)、[ADMIN-US-242](ADMIN-US-242-role-based-visibility.md)
- 本机数据（未同步）的操作记录：不在本轮，它没有服务端审计

### 前置的平台能力

- 不依赖平台新能力。审计是产品私有服务端的表与只读函数，不经平台的历史或活动索引。

## 验收标准

| #   | 前置条件                                                                                                                                                                                                                                           | 操作                                                                                                                                     | 预期结果                                                                                                                                                                                                                                                                                                                                                                      | 状态 |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| 1   | ADMIN-US-225 预置的只读成员与管理员；空间里发生过成员角色调整、分支改名与一次合并，其中一名操作者之后已退出空间                                                                                                                                    | 两人各自点侧栏「审计」                                                                                                                   | 两人都进入审计页，看到同一批条目，新的在上。每条写明谁、何时、做了什么与对象名称；有改动的写明改前与改后，例如把乙的角色由编辑者改为只读成员、把分支「报价调整」改名为「三季度报价」。时间显示相对时间并可查看完整时间。默认不出现 JSON 与内部标识，用词与契约 C07 的术语表一致；展开「技术详情」才列出事件标识、操作标识与对象标识。已退出的操作者显示为已离开的成员加短标识 | ⬜   |
| 2   | 空间里依次发生过：自助创建、改名、归档与恢复；邀请的创建、撤销、拒绝与接受，成员角色调整、退出与移出；主干保护变更；分支的首次推送、改名、归档、恢复、删除与移交；接替并覆盖了主干的更新；送审、退回修改、批准、撤销阻塞意见、合并到主干与直接推送 | 打开审计，逐个类别筛选                                                                                                                   | 上述每一种事件都有一条可读条目，归在对应类别下，没有一条只显示动作的内部名称。主干保护变更写明改前与改后的档。接替的条目写明变更请求改指到了哪条分支，并逐处列出「覆盖了主干的更新」所在的记录与字段，记录用显示名、字段用标签                                                                                                                                                | ⬜   |
| 3   | 协作包的事件文案登记表                                                                                                                                                                                                                             | 新增一种命令或系统事件而不登记文案，运行协作包的单元测试；另让审计页读到一条登记表里没有的事件                                           | 单元测试失败，并指出缺少文案的事件类型。审计页把这条事件显示为未登记的事件并带上动作名，可以展开技术详情，其余条目不受影响，不丢条目                                                                                                                                                                                                                                          | ⬜   |
| 4   | 审计超过 120 条，涉及多个类别与多名成员                                                                                                                                                                                                            | 先看默认视图；再选类别「成员与邀请」并把操作者选为乙，连续点「加载更早」到末尾；刷新页面；把地址发给另一名成员打开                       | 默认视图不含订阅与标记通知已读这两类个人操作，筛选条写明这一点并可勾选显示。筛选后只出现符合条件的条目，不漏不重，每次加载 50 条，到末尾时写明没有更早的事件。筛选条件写在地址里，刷新后保持；另一名成员打开同一地址看到相同的筛选结果                                                                                                                                        | ⬜   |
| 5   | 一条变更请求经过冲突选择、一次退回修改后被撤销阻塞、两人批准后合并进主干；另有一次直接推送                                                                                                                                                         | 在审计里展开「合并到主干」条目与直接推送条目                                                                                             | 合并条目列出：对应的变更请求、所依据的合并预览、逐项的冲突选择、批准人、被撤销的阻塞意见及理由、当时的主干保护修订与实际合并人，并可跳到历史页的那个主干版本查看最终的字段差异。直接推送条目同样能追到它的合并预览与主干版本。版本的原作者与合并人分开显示                                                                                                                    | ⬜   |
| 6   | 甲开着审计页，一次不带筛选，一次筛选为「分支」                                                                                                                                                                                                     | 乙给一条分支改名；丙发表一条评论                                                                                                         | 甲不刷新：不带筛选时两条都出现在顶部；筛选为「分支」时只出现改名这一条。页面上的事件总数随之更新                                                                                                                                                                                                                                                                              | ⬜   |
| 7   | 分两个场景：甲已加载两页审计后断网；甲离线冷启动后直接打开审计地址                                                                                                                                                                                 | 查看页面，并尝试加载更早与切换筛选                                                                                                       | 第一个场景：已加载的条目保留，页面写明离线与这些条目的读取时间，加载更早与筛选停用并写明需要联网；联网后恢复，条目不重复。第二个场景：页面写明查看审计需要联网，不显示空列表                                                                                                                                                                                                  | ⬜   |
| 8   | 丙不是空间甲的成员；丁刚被移出空间甲；戊是空间甲的管理员                                                                                                                                                                                           | 丙与丁打开空间甲的审计地址；两人以有效会话绕过界面直接调用审计分页读取与审计投影，传入空间甲的标识；戊直接对审计表发插入、修改与删除请求 | 丙与丁看到无权访问页，页面不出现空间甲的名称；读取函数返回空，投影返回零行。戊的三种写请求全部被拒，审计的条数与内容不变。任何条目与技术详情里都不出现邀请令牌、令牌摘要与受邀邮箱                                                                                                                                                                                            | ⬜   |
| 9   | 三端（Angular / React / Vue）；ADMIN-US-225 预置的角色账号                                                                                                                                                                                         | 运行同一份用例：可读条目、类别筛选、合并追溯、实时出现与隔离负例                                                                         | 条目文案、筛选结果与 testid 一致                                                                                                                                                                                                                                                                                                                                              | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

未带前缀的路径相对协作包源码 `rxdb-admin-template/packages/collaboration/src/`；以 `rxdb-admin-template/` 开头的是仓库根路径。

- **不新增命令，要改一个只读函数、一段审计写入和客户端呈现**。
- **事件文案登记表**（新增 `client/audit-text.ts`）。以审计的动作名为键，每项给出类别与一个渲染函数：输入事件与上下文（成员、角色常量、实体与字段标签），输出句子片段与可点的对象链接。`client/pr-view.ts` 的 `auditLabels` 与 `auditLabel()` 并入这张表，变更请求页的讨论处理历史改从这里取文案。未登记的动作走统一兜底：显示「未登记的事件」加动作名。
- **完备性测试**。全集是 `server/input.ts` 里 `shapes` 的键（需要导出键清单）加上不经命令产生的动作（今天只有 `server/engine.ts` 的 `bootstrap`；ADMIN-US-244 的自助创建会再加一个）。单元测试逐个断言登记表里有对应项、类别不为空、渲染结果不含内部名称。之后任何故事新增命令而不登记，这条测试即失败。
- **类别是客户端概念**。登记表导出「类别 → 动作名清单」，筛选时把所选类别展开成动作名数组交给读取函数。类别固定七个：空间、成员与邀请、分支、变更请求与审核、进入主干、讨论、个人操作。「个人操作」只含订阅与标记通知已读，默认不选。
- **读取函数加筛选**（新迁移）。`public.admin_audit_page()` 今天的六个参数里只有变更请求与讨论两个筛选。增加动作名数组与操作者两个可空参数；`CREATE OR REPLACE` 不能改参数表，迁移里先删旧签名再建新的，避免 PostgREST 在两个重载之间无法裁决。两个读取来源（`read-source.ts` 的 `supabaseReadSource()` 与 `server/pg-read.ts`）都按参数名调用，新参数有缺省值，旧前端的调用照常解析。
- **筛选不能退化成扫全表**。现有分页靠 `(team_id, app_id, seq)` 索引逆序取上限，读的行数只与页大小有关（ADMIN-US-217 AC#6）。按动作筛选时，热表 `public.admin_audit` 与归档表 `admin_private.audit_archive` 各加 `(team_id, app_id, action, seq)` 与 `(team_id, app_id, actor_id, seq)` 两个索引，函数对所选的每个动作各自带上限地逆序取、再合并取前一页，读的行数只与页大小和所选动作数有关。在 5 万条审计的库上复测每页耗时，口径同 ADMIN-US-217 AC#6。迁移幂等，登记到 `rxdb-admin-template/deploy/migrations.json`。
- **审计详情要带上渲染所需的名称与变更前的值**。`engine.ts` 的 `auditDetails()` 今天只有命令加结果。改为各命令可以附带一段对象快照：对象当时的名称（分支名、变更请求标题、空间名）与变更前的值（角色调整前的权限集合、主干保护变更前的阶段配置、改名前的名称）。只对新写入的事件生效；存量事件没有这些字段时，对象名称取当前已加载的元数据里的名称，取不到就显示短标识，改前值不显示。`auditExcluded` 的四项（令牌摘要、邮箱、版本内容、数据模式清单）照旧不收录；审计对全体有查看权的成员可读，快照里只放这些成员本来就读得到的内容。
- **操作者与对象里的人名**。`public.admin_members` 只列有效成员，已退出或被移出的人解析不到邮箱，显示为「已离开的成员」加短标识；不为此放宽成员投影，也不把邮箱写进审计。
- **审计页**（新增 `client/audit-view.ts`，协作包的一份原生 DOM）。`client/history-view.ts` 里的 `auditTimeline()` 与 `auditSummary()` 移除，历史页只留版本历史。`client/audit-timeline.ts` 的 `AuditTimeline` 今天假定「已加载的是完整日志的一个连续后缀」，用已加载条数与总数比较判断是否还有更早的事件；带筛选时这个假定不成立，改为每组筛选条件一条时间线，是否还有更早的事件看读取返回的游标。
- **实时**。每条改变状态的命令的广播都带 `audit` 类别（`server/signal.ts` 的 `broadcastOf()`），客户端今天按修订号重读最近一窗（`client/controller.ts` 的 `recentAudit`）。带筛选时按当前筛选条件重读第一页并与已加载的条目按事件标识去重。事件总数取版本行的 `audit_count`，只在不带筛选时显示；筛选后的条数没有读取来源，不显示数字。
- **合并追溯用现有读面**。合并审计的详情里有变更请求与合并预览的标识；冲突选择与策略修订在 `public.admin_candidates`，批准、退回与撤销阻塞在 `public.admin_reviews`，合并产生的主干版本经 `public.admin_commits.candidate_id` 对上。条目展开时才读（`controller.ts` 的 `prDetail()` 与 `candidateContent()`），读不到时显示占位，不阻塞列表。直接推送的隐式变更请求默认不出现在变更请求列表里（C09），但从审计条目可以打开。
- **离线**。审计不进本机库，只在内存缓存里。断网后保留已加载的条目并标明读取时间；冷启动离线没有任何缓存，页面只写明需要联网。不把审计写进本机库。
- **隔离不靠界面**。非成员调用读取函数得到空（函数内先判 `admin_private.can_read()`），投影 `public.admin_audit_events` 两支各自按成员资格过滤，热表有行级策略；客户端角色对审计表没有写权限，专用角色只有 INSERT。AC#8 的负例直接打这些读写面，沿用 ADMIN-US-225 的「以页面里的会话直接调用只读投影」助手。
- **三端对称**。登记表、筛选状态、时间线与页面都在协作包里；三端只登记空间路由下的 audit 页面做宿主，侧栏菜单项按 ADMIN-US-242 的功能权限表声明所需权限为 read。筛选条件与地址的互转在协作包里实现，三端用各自的路由读写查询参数，参数名进对称性测试。testid 登记进 ADMIN-US-227 的契约，文案进 `messages.ts` 的词条目录。
- 用例：`rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts` 今天没有对审计折叠块的界面断言，审计内容是经只读投影断言的，这些断言不动。`openView()` 里「历史与审计」这个分区名随审计移出而失效，由 ADMIN-US-258 与本故事各自改到新页面；审计页的界面用例全部新增。

## 实现文件

- `rxdb-admin-template/supabase/migrations/` —— 新增一条迁移（新增）：`admin_audit_page()` 增加动作与操作者筛选并替换旧签名，热表与归档表各加两个筛选索引
- `rxdb-admin-template/deploy/migrations.json` —— 登记新迁移的回滚说明
- `rxdb-admin-template/packages/collaboration/src/client/audit-text.ts`（新增）—— 事件文案登记表、类别与兜底
- `rxdb-admin-template/packages/collaboration/src/client/audit-view.ts`（新增）—— 审计页：条目、技术详情、筛选条、合并追溯的展开区、离线与空态
- `rxdb-admin-template/packages/collaboration/src/client/history-view.ts` —— 移除 `auditTimeline()` 与 `auditSummary()`
- `rxdb-admin-template/packages/collaboration/src/client/pr-view.ts` —— `auditLabels`、`auditLabel()` 移到登记表，讨论处理历史改用登记表
- `rxdb-admin-template/packages/collaboration/src/client/audit-timeline.ts` —— 按筛选条件分时间线，是否还有更早的事件改看游标
- `rxdb-admin-template/packages/collaboration/src/client/controller.ts` —— 审计读取带筛选；广播到达后按当前筛选重读第一页
- `rxdb-admin-template/packages/collaboration/src/reader.ts` —— `audit()` 与 `auditRows()` 传动作与操作者
- `rxdb-admin-template/packages/collaboration/src/model.ts` —— `AuditQuery` 增加动作与操作者
- `rxdb-admin-template/packages/collaboration/src/server/engine.ts` —— `auditDetails()` 收录各命令附带的对象快照
- `rxdb-admin-template/packages/collaboration/src/server/membership.ts` —— 角色调整与主干保护变更附带变更前的值
- `rxdb-admin-template/packages/collaboration/src/server/input.ts` —— 导出命令类型清单，供完备性测试取全集
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 各事件的句式、类别名、筛选条与离线说明的词条
- `rxdb-admin-template/apps/react/src/app/router.tsx`、`rxdb-admin-template/apps/angular/src/app/app.routes.ts`、`rxdb-admin-template/apps/vue/src/app/router.ts` —— 登记空间路由下的审计页
- `rxdb-admin-template/apps/react/src/app/shell/workbench-menu.tsx`、`rxdb-admin-template/apps/angular/src/app/shell/workbench-menu.ts`、`rxdb-admin-template/apps/vue/src/app/shell/workbench-menu.ts` —— 侧栏「空间」分组增加「审计」
- `rxdb-admin-template/packages/collaboration/src/client/audit-text.spec.ts`（新增）—— 完备性测试与各事件的句式
- `rxdb-admin-template/packages/collaboration/src/client/audit-timeline.spec.ts` —— 带筛选的分页与去重
- `rxdb-admin-template/packages/collaboration/src/server/engine.spec.ts` —— 对象快照的内容与不收录的字段
- `rxdb-admin-template/packages/collaboration/src/server/audit-archive.integration.spec.ts` —— 筛选后的分页跨热表与归档表不漏不重，读的行数有界
- `rxdb-admin-template/packages/collaboration/src/server/read-projections.integration.spec.ts` —— 非成员与被移出成员读不到审计，客户端角色写不了审计
- `rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts` —— 三端的审计页用例与负例

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)（信息架构的路由与侧栏）
- [协作共享契约](../../collaboration-contract.md)：C06 的审计可追溯性、C08 功能权限表（浏览审计所需权限为 read）、C09 各转换的审计要求、C10「修改保护级别」
- [决策 D-14～D-24](../../decisions.md#d-14单一数据通道)：D-18、D-20（接替登记时的「覆盖了主干的更新」留审计）
- [ADMIN-EPIC-007](../../epics/ADMIN-EPIC-007.md)
- 前置：[ADMIN-US-213 提交历史、合并审计与版本恢复草稿](ADMIN-US-213-history-audit-restore.md)（AC#2 的呈现与入口由本故事接替；AC#6 的隔离保留）
- 前置：[ADMIN-US-237 空间切换器、空间路由与上下文恢复](ADMIN-US-237-space-switcher-routes-restore.md)（空间路由与无权访问页）
- 同阶段：[ADMIN-US-258 版本历史、对比与恢复](ADMIN-US-258-version-history-compare-restore.md)（历史页，审计从它移出）、[ADMIN-US-253 分支管理：列表、改名、归档、恢复与删除](ADMIN-US-253-branch-management.md)、[ADMIN-US-254 团队分支：看见同事在改什么，并能移交](ADMIN-US-254-team-branches-transfer.md)、[ADMIN-US-257 接替已送审的分支并留痕](ADMIN-US-257-succeed-reviewed-branch-with-trace.md)
- 前序阶段：[ADMIN-US-241 角色预设与成员管理](ADMIN-US-241-role-presets-member-management.md)（角色名）、[ADMIN-US-242 按角色显隐：菜单、路由、顶栏与页面入口同一口径](ADMIN-US-242-role-based-visibility.md)（功能权限表）、[ADMIN-US-243 空间设置：主干保护与审批阶段配置](ADMIN-US-243-space-settings-protection-stages.md)、[ADMIN-US-244 自助创建团队空间与空间生命周期](ADMIN-US-244-self-serve-team-space-lifecycle.md)、[ADMIN-US-245 邀请：按角色、落地卡片一键加入](ADMIN-US-245-role-based-invite-landing-card.md)、[ADMIN-US-261 直接推送到主干](ADMIN-US-261-direct-push-to-main.md)、[ADMIN-US-228 术语一次切换与协作用例迁移](ADMIN-US-228-terminology-switch-e2e-migration.md)（术语表）、[ADMIN-US-225 三端全栈验收基座、角色预置账号与旧验收证据连续性](ADMIN-US-225-fullstack-acceptance-base-evidence-continuity.md)
- 后续：[ADMIN-US-263 审核一屏完成：合并条件清单、批准并合并与自动合并](ADMIN-US-263-single-screen-review-merge-checklist.md)、[ADMIN-US-264 主干无冲突前进时保留已有批准（空间开关）](ADMIN-US-264-keep-approvals-on-clean-advance.md)（各自登记审计文案）、[ADMIN-US-248 空间规模、配额与保留](ADMIN-US-248-space-scale-quota-retention.md)（隐式记录归档后审计仍可查）
- 旧故事：[ADMIN-US-217 协作服务生产部署与运维闭环](ADMIN-US-217-production-deployment-operations.md)（审计归档与分页的有界读取）
- 旧故事：[ADMIN-US-203 团队操作权限与服务端隔离](ADMIN-US-203-permission-server-isolation.md)（审计表直写一律拒绝）
- 旧故事：[ADMIN-US-219 协作读取、实时与身份校验改用 Supabase 原生能力](ADMIN-US-219-supabase-native-read-realtime.md)（只读投影与广播）
