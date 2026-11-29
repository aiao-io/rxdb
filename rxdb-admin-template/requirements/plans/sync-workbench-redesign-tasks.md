# 同步、空间与分支体验重做：方案与实施计划

2026-11-29 立项。本文记录方案评审的结论、故事地图、分阶段顺序、旧故事处置、平台缺口和待产品负责人确认的决策。产品规则以各故事、[决策 D-14～D-24](../decisions.md#d-14单一数据通道) 与[共享契约](../collaboration-contract.md#下一版规则)为准；本文不是状态视图，状态见 [status-overview](../status-overview.md)。

## 五项诉求落在哪里

| 诉求                 | 落点                                                                                 | 故事                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| -------------------- | ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 显式推送             | 顶栏「推送 ↑N」，推送前的确认条列出会推什么；直接推送空间里推送即进入主干            | [ADMIN-US-227](../stories/collaboration/ADMIN-US-227-sync-workbench-kernel-bindings-header.md)、[ADMIN-US-229](../stories/collaboration/ADMIN-US-229-explicit-push.md)、[ADMIN-US-261](../stories/collaboration/ADMIN-US-261-direct-push-to-main.md)                                                                                                                                                                                                                                                                                                                                                                                                      |
| 显式拉取             | 顶栏「拉取 ↓N」，落地后立即出现在正在看的数据里；带不进时一键更新分支                | [ADMIN-US-230](../stories/collaboration/ADMIN-US-230-explicit-pull-visible.md)、[ADMIN-US-235](../stories/collaboration/ADMIN-US-235-after-merge-local-landing.md)、[ADMIN-US-256](../stories/collaboration/ADMIN-US-256-update-branch-local-or-unreviewed.md)                                                                                                                                                                                                                                                                                                                                                                                            |
| 不同账户看到不同功能 | 五个角色预设；菜单、路由、顶栏、页面入口四层用同一张功能权限表                       | [ADMIN-US-241](../stories/collaboration/ADMIN-US-241-role-presets-member-management.md)、[ADMIN-US-242](../stories/collaboration/ADMIN-US-242-role-based-visibility.md)、[ADMIN-US-233](../stories/collaboration/ADMIN-US-233-permission-change-feedback.md)、[ADMIN-US-243](../stories/collaboration/ADMIN-US-243-space-settings-protection-stages.md)                                                                                                                                                                                                                                                                                                   |
| 分支与工作树管理     | 顶栏分支芯片；分支页的改名、归档、删除、移交与团队分支；工作树分区                   | [ADMIN-US-249](../stories/collaboration/ADMIN-US-249-working-branch-and-branch-chip.md)、[ADMIN-US-250](../stories/collaboration/ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md)、[ADMIN-US-253](../stories/collaboration/ADMIN-US-253-branch-management.md)、[ADMIN-US-254](../stories/collaboration/ADMIN-US-254-team-branches-transfer.md)、[ADMIN-US-258](../stories/collaboration/ADMIN-US-258-version-history-compare-restore.md)、[ADMIN-US-260](../stories/collaboration/ADMIN-US-260-worktree-parallel-editing-management.md)                                                                                                         |
| 团队协作变化         | 团队空间进外壳；自助建空间与按角色邀请；一步送审；审核一屏完成；通知与在线成员进顶栏 | [ADMIN-US-237](../stories/collaboration/ADMIN-US-237-space-switcher-routes-restore.md)、[ADMIN-US-238](../stories/collaboration/ADMIN-US-238-team-space-entity-pages.md)、[ADMIN-US-244](../stories/collaboration/ADMIN-US-244-self-serve-team-space-lifecycle.md)、[ADMIN-US-245](../stories/collaboration/ADMIN-US-245-role-based-invite-landing-card.md)、[ADMIN-US-262](../stories/collaboration/ADMIN-US-262-one-step-submit-request-merge.md)、[ADMIN-US-263](../stories/collaboration/ADMIN-US-263-single-screen-review-merge-checklist.md)、[ADMIN-US-265](../stories/collaboration/ADMIN-US-265-review-inbox-notifications-presence-in-shell.md) |

## 现状与落差

- Admin 今天没有 RxDB 层的 Supabase 数据同步。工作台库不连远端；团队库走提交交换，「同步」按钮一步做完「存成提交 + 上传到个人任务分支」，入口只在协作页里，没有待推送与待拉取计数。
- dev-rxdb-supabase 顶栏的「拉取 ↓N / 推送 ↑N / 同步中心」走的是变更日志同步加 RLS 直写，同一字段后写生效。它没有安装 working-tree 插件，分支只有「新建 + 切换」，没有工作树；工作树的参考界面在 dev-rxdb-angular / react / vue 的 working-tree 页。
- demo 的「不同账号看到不同功能」是页面内的数据范围与写入口差异，菜单与路由对所有身份相同。
- 平台约束：同一批实体不能同时走日志同步与提交交换；挂在可写检出位（工作树）时不能拉取、不能导入提交。
- Admin 的任务不能改名、归档、删除、移交，起点不可变，合并后即弃；团队只能由运维脚本创建；外壳菜单对所有账号相同；团队数据藏在协作页的小编辑区里，与工作台库是两套互不相通的数据。

## 方向：一条通道，对齐交互形态

全产品的数据只走「提交交换 + 服务端权威合并」一条通道。向 dev-rxdb-supabase 对齐的是交互形态：外壳顶栏的「拉取 ↓N / 推送 ↑N / 同步中心」、结果提示、公开的 testid（`sync-pull`、`sync-push`、`sync-center-toggle`、`data-sync-round` 与 demo 同名）。不对齐的是数据通道：不部署日志同步与 RLS 直写。

三份完整设计由体验、可行性、治理与安全三个视角分别打分（10 分制）：

| 方案           | 做法                                                                                 | 体验 | 可行性 | 治理与安全 | 结论                                                                                        |
| -------------- | ------------------------------------------------------------------------------------ | ---: | -----: | ---------: | ------------------------------------------------------------------------------------------- |
| A 一条提交通道 | 个人与团队数据都走提交交换，主干只由服务端合并改写；把「同步」拆成推送与拉取放进顶栏 |  7.5 |    6.5 |          7 | 采用                                                                                        |
| B 日志同步直写 | 数据通道整体换成与 demo 相同的变更日志同步，分支与工作树只在本机                     |  4.5 |      3 |        2.5 | 不采用：同一字段后写静默覆盖；审核失去约束力；分支与工作树只是单机沙盘；与 D-11 第 2 条相反 |
| C 双通道混合   | 个人数据走日志同步，团队数据走提交交换                                               |    6 |      7 |          6 | 不采用：同一对按钮两种冲突承诺，两套契约与服务端；它的用户词汇与分期切法已并入 A            |

选 A 的代价如实写明：

- 不是实时协作。别人的修改要等它进入主干、我再点拉取才看得到。
- 空间内没有实体级、行级、字段级的读隔离。要让不同账号看到不同数据只能拆空间。
- 未推送的修改只在一台设备上，清浏览器数据即丢；本轮只做拦截、导出与提醒。
- 继续加厚产品私有的协作服务端，日后迁到平台 epic-017 的成本只增不减。

## 体验原则

1. 业务数据进出本机由用户显式触发；唯一例外是自己触发的直接推送或合并成功后本机主干快进，结果提示逐条列出一并落地的他人版本
2. 绝不静默覆盖：不同字段自动合并，同一字段由人逐项选择
3. 拉取之后看得见：主干新版本立即出现在正在看的数据里，做不到时常驻说明并给一键出路
4. 推送永远推我所在的位置，位置用文字常驻标明（分支芯片 + 上下文条），不只靠颜色
5. 每个数字有单位、清单和上次检查时间；徽标数等于清单行数
6. 不可用就说明原因：入口保留、可聚焦、读屏读出原因；纯管理入口对无权者隐藏
7. 失败不丢数据、不阻塞无关操作，每条「需要处理」都有出路
8. 同一事件只进一个待办入口：影响本机未推送内容的进「需要处理」，他人与我相关的进通知
9. 只在此设备的内容常驻标明，退出、换号、移除前拦截并可导出
10. 用业务语言：记录显示名、字段标签、表单控件；一个概念只有一个用户词
11. 菜单隐藏不是安全边界，每个按角色隐藏的入口都有绕过界面被拒的用例
12. 三端同一份用例与 testid 契约，任一端缺入口即未完成

## 用户词汇

一个概念只有一个用户词。右列是今天界面与代码里的说法，交付后不再出现在界面上。

| 用户词                     | 含义                                                                                                                       | 取代                         |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| 空间                       | 一份数据和能看到它的一群人；顶栏最左切换。                                                                                 | 团队 / 工作区                |
| 主干                       | 空间里大家看到的正式数据，只有服务端合并能改变它。                                                                         | 共享数据 / shared            |
| 分支                       | 我对主干的一份独立修改。状态固定一套：仅在此设备 / 已推送 / 审核中 / 已合并 / 已归档 / 已被接替。                          | 任务 / 开始修改              |
| 修改                       | 已保存、尚未推送的改动，只在此设备；↑N 按记录条数计。                                                                      | 已保存未提交 + 已提交未同步  |
| 版本                       | 已存下、不可改写的一组修改，带说明、作者、时间。只指这一件事；数据模式与审批规则不叫版本。                                 | 提交 / commit                |
| 推送                       | 把我所在位置的修改存成版本并送到云端同一位置。界面不提供单独的「存为版本」。                                               | 同步                         |
| 拉取                       | 取回主干与当前分支的云端新版本，并尽量让它立即出现在我正在看的数据里。↓N 按版本计。                                        | 拉取远端版本 / 刷新团队状态  |
| 更新分支                   | 拉取后无法自动带入时的一键后续：把主干新版本并进我的分支，同字段冲突逐项选择。                                             | （原无）                     |
| 送审 / 请求合并 / 变更请求 | 把分支交给别人合并：需要审核的空间叫「送审」，直接推送空间里没有合并权的人叫「请求合并」，两者产生的都是变更请求。         | 数据 PR / 创建 PR + 请求审核 |
| 合并预览                   | 合并后主干会变成什么样的不可变结果，批准与合并都绑定它。                                                                   | 候选 / B、S、T               |
| 退回修改                   | 审核者要求作者再改的结论。                                                                                                 | 要求修改                     |
| 主干保护                   | 空间属性：直接推送 / 需要审核 / 多级审批。                                                                                 | 审批策略 / 免审批模式        |
| 角色与合并权               | 五个角色：管理员 / 合并者 / 编辑者 / 审核者 / 只读成员。能把修改并进主干的权限统一叫「合并权」，按钮统一叫「合并到主干」。 | 六项权限复选 / 发布权        |
| 需要处理                   | 同步中心里影响本机未推送内容的事项：分叉、结果不确定、超限、权限变化、本机副本异常。                                       | 待确认请求（全局单槽）       |
| 工作树                     | 一条分支在本机的一个独立编辑位，在它自己的标签页里打开；默认只有主工作树。                                                 | （原无）                     |

## 信息架构

- **顶栏，三端同一布局，挂在 AdminLayout 的 headerStart / headerEnd 插槽**：左：空间切换器（本机数据、我加入的团队空间，各带角色与待我审核数；底部「创建团队空间…」「接受邀请…」）｜分支芯片（「主干」或「分支：名称 · 未推送 3 · 落后 2」）。右：状态标识（离线 / 同步中 / 需要处理 N）｜拉取 ↓N｜推送 ↑N｜同步中心｜条件主动作（送审 / 请求合并 / 合并到主干）｜通知铃铛｜在线成员｜账号菜单。
- **出现范围**：同步组只在团队空间路由下出现；本机数据路由下不出现，切换器标「本机数据（未同步）」。折叠优先级：宽度不足时依次收起在线成员 → 主动作并入同步中心 → 同步组收成一个带合计的按钮（默认阈值 1024 / 768 像素）。在分支上时上下文条用文字写明「修改去哪、何时对别人生效、是否仅在此设备」。
- **计量（C07）**：↑N = 当前位置尚未到达其目的地的修改涉及的记录数（在分支上 = 未推送；在直接推送的主干上 = 尚未进入主干）；↓N = 本机主干头与云端主干头之间的版本数 + 当前分支云端新版本数，不按作者排除。同步中心待拉取清单按版本逐行，行数 = ↓N。实时通知、重连、回前台、每次命令后重算并显示上次检查时间。
- **同步中心**：宽屏侧栏、窄屏抽屉：账号·角色·空间·分支·在线 → 待推送（按实体分组，一条记录一行，可展开字段改前→改后；「放弃修改」）→ 上次未完成上传的版本（仅出错时出现，可重试）→ 待拉取 → 需要处理 → 最近活动（本机最近 20 轮，只读）。
- **待办入口分工**：需要处理 = 影响本机未推送内容、要我在这台设备上处置的事；通知铃铛 = 别人做了与我相关的事（含「待我审核」筛选）；变更请求页的「待我审核」是列表视图；最近活动只是日志。权限变化：有未推送内容受影响只进「需要处理」，否则只进通知。
- **路由**：/s/:空间/{dashboard | entities/… | changes | changes/:id | branches | history | audit | members | settings | search}；本机数据沿用现有路由；/collaboration 重定向到上次的团队空间。离线外壳接管范围同步扩到空间路由。
- **侧栏**：概览｜数据（各实体，带未推送条数）｜协作：变更请求、分支、历史｜空间：成员与角色*、空间设置*、审计｜搜索（带 * 仅管理员）。
- **三端落地**：一份与框架无关的同步工作台内核 + 三端同名薄绑定（对称性测试强制）；顶栏通用部件沿用 mountAccount 的一份原生 DOM 做法，公开 testid 契约（sync-pull、sync-push、sync-center-toggle、data-sync-round 与 demo 同名）与替换示例；实体页、菜单、路由守卫各端原生。

## 角色与显隐

- 服务端授权不变：成员行上的六项权限（read / edit / comment / review / merge / manage），作用域是空间，逐命令裁决；不建角色表。
- 界面五个角色预设，前端、服务端校验与种子共用一份常量：管理员 = 六项；合并者 = read+edit+comment+review+merge；编辑者 = read+edit+comment；审核者 = read+comment+review；只读成员 = read。非预设组合显示「自定义」。不能授予自己没有的权限，不能降级最后一名管理员。
- 显隐四层：能进哪些空间 → 侧栏与路由（一张「功能 → 所需权限」表，实体菜单与自定义页面也可声明所需权限，属界面层、非安全边界）→ 顶栏同步组与主动作 → 页面内入口。
- 授权来源分工（C08）：进入空间后的菜单、路由、入口只读该空间库的授权快照（离线沿用上次，从未取到则写入口全关）；空间切换器的空间列表与角色在线读成员投影，离线显示上次缓存并标时间。
- 合并权不被便捷入口放宽：直接推送、批准并合并、自动合并都由服务端核对触发者当下持有 merge。审核资格排除：变更请求作者、分支当前与历任所有者、来源分支上任一版本的作者。
- 默认值：创建向导问「几个人一起用」，1～2 人预选直接推送，3 人及以上预选需要审核；受邀默认角色在直接推送空间为合并者，在需要审核的空间为编辑者；空间里没有人能批准时，合并条件清单给出「邀请审核者」与「修改主干保护」两条出路。
- 诚实边界：空间内没有实体级、行级、字段级读隔离；已推送的分支对全体有查看权成员可读（D-24）；要隔离数据只能拆空间；不引入访客与匿名身份。

## 故事地图

5 个 Epic、44 条故事，全部 Backlog。

### [ADMIN-EPIC-006](../epics/ADMIN-EPIC-006.md) 显式同步与外壳同步工作台

任何成员在团队空间的任何页面都能看清本机与云端差多少，自己决定何时推送、何时拉取，出了问题有明确出路。

| 故事                                                                                                                                                    | 优先级 | 阶段   | 承接的旧验收                                                         |
| ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ------ | -------------------------------------------------------------------- |
| [ADMIN-US-225 三端全栈验收基座、角色预置账号与旧验收证据连续性](../stories/collaboration/ADMIN-US-225-fullstack-acceptance-base-evidence-continuity.md) | High   | 阶段 0 | —                                                                    |
| [ADMIN-US-226 阶段 0 技术验证与平台缺口立项](../stories/collaboration/ADMIN-US-226-tech-validation-platform-gap-stories.md)                             | High   | 阶段 0 | —                                                                    |
| [ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](../stories/collaboration/ADMIN-US-227-sync-workbench-kernel-bindings-header.md)                 | High   | 阶段 1 | —                                                                    |
| [ADMIN-US-228 术语一次切换与协作用例迁移](../stories/collaboration/ADMIN-US-228-terminology-switch-e2e-migration.md)                                    | High   | 阶段 1 | —                                                                    |
| [ADMIN-US-229 顶栏显式推送](../stories/collaboration/ADMIN-US-229-explicit-push.md)                                                                     | High   | 阶段 1 | ADMIN-US-206 AC#1、AC#4、AC#10、AC#11；ADMIN-US-205 AC#5、AC#8、AC#9 |
| [ADMIN-US-230 顶栏显式拉取：主干落地并立即可见](../stories/collaboration/ADMIN-US-230-explicit-pull-visible.md)                                         | High   | 阶段 1 | ADMIN-US-206 AC#2、AC#6；ADMIN-US-219 AC#7（数据面改为显式拉取）     |
| [ADMIN-US-231 同步中心](../stories/collaboration/ADMIN-US-231-sync-center.md)                                                                           | High   | 阶段 2 | —                                                                    |
| [ADMIN-US-232 需要处理：分叉、结果不确定与会话过期](../stories/collaboration/ADMIN-US-232-needs-attention-divergence-uncertain-session.md)              | High   | 阶段 2 | ADMIN-US-206 AC#5、AC#8、AC#9                                        |
| [ADMIN-US-233 权限变化的即时反馈](../stories/collaboration/ADMIN-US-233-permission-change-feedback.md)                                                  | Medium | 阶段 3 | —                                                                    |
| [ADMIN-US-234 只在此设备的内容：退出拦截、导出与移除](../stories/collaboration/ADMIN-US-234-device-only-content-protection.md)                          | High   | 阶段 2 | —                                                                    |
| [ADMIN-US-235 合并之后的本机落地](../stories/collaboration/ADMIN-US-235-after-merge-local-landing.md)                                                   | High   | 阶段 2 | ADMIN-US-207 AC#5（已合并后继续修改的去向）                          |
| [ADMIN-US-236 本机副本自检与修复](../stories/collaboration/ADMIN-US-236-local-copy-self-check-repair.md)                                                | High   | 阶段 2 | —                                                                    |

### [ADMIN-EPIC-007](../epics/ADMIN-EPIC-007.md) 空间与按角色显隐

团队数据用完整外壳工作台浏览与编辑；不同角色看到不同的菜单、页面与按钮，并知道为什么。

| 故事                                                                                                                                          | 优先级 | 阶段   | 承接的旧验收                                                  |
| --------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ------ | ------------------------------------------------------------- |
| [ADMIN-US-237 空间切换器、空间路由与上下文恢复](../stories/collaboration/ADMIN-US-237-space-switcher-routes-restore.md)                       | High   | 阶段 1 | ADMIN-US-202 AC#2、AC#3；ADMIN-US-204 AC#5；ADMIN-US-206 AC#7 |
| [ADMIN-US-238 团队空间的实体页](../stories/collaboration/ADMIN-US-238-team-space-entity-pages.md)                                             | High   | 阶段 1 | ADMIN-US-205 AC#1、AC#3、AC#6；ADMIN-US-221 AC#2              |
| [ADMIN-US-239 首次载入、离线浏览与从本机数据导入](../stories/collaboration/ADMIN-US-239-first-load-offline-import-local.md)                   | Medium | 阶段 2 | ADMIN-US-204 AC#1、AC#2                                       |
| [ADMIN-US-240 首次使用引导与空态](../stories/collaboration/ADMIN-US-240-first-use-guidance-empty-states.md)                                   | Medium | 阶段 3 | —                                                             |
| [ADMIN-US-241 角色预设与成员管理](../stories/collaboration/ADMIN-US-241-role-presets-member-management.md)                                    | High   | 阶段 3 | ADMIN-US-203 AC#1（界面呈现）                                 |
| [ADMIN-US-242 按角色显隐：菜单、路由、顶栏与页面入口同一口径](../stories/collaboration/ADMIN-US-242-role-based-visibility.md)                 | High   | 阶段 3 | ADMIN-US-203 AC#7（范围扩到菜单与路由）                       |
| [ADMIN-US-243 空间设置：主干保护与审批阶段配置](../stories/collaboration/ADMIN-US-243-space-settings-protection-stages.md)                    | High   | 阶段 3 | ADMIN-US-216 AC#4（策略呈现为三档保护）                       |
| [ADMIN-US-244 自助创建团队空间与空间生命周期](../stories/collaboration/ADMIN-US-244-self-serve-team-space-lifecycle.md)                       | High   | 阶段 3 | ADMIN-US-202 AC#2（无团队只能等待邀请）                       |
| [ADMIN-US-245 邀请：按角色、落地卡片一键加入](../stories/collaboration/ADMIN-US-245-role-based-invite-landing-card.md)                        | Medium | 阶段 3 | ADMIN-US-202 AC#1（拟授权限的界面呈现改为角色）               |
| [ADMIN-US-246 实体接入空间：声明、启动期校验与数据模式升级](../stories/collaboration/ADMIN-US-246-entity-space-declaration-schema-rollout.md) | Medium | 阶段 7 | ADMIN-US-101 AC#1（注册步骤增加空间声明）                     |
| [ADMIN-US-247 团队空间的搜索、概览与命令面板](../stories/collaboration/ADMIN-US-247-team-space-search-dashboard.md)                           | Medium | 阶段 7 | —                                                             |
| [ADMIN-US-248 空间规模、配额与保留](../stories/collaboration/ADMIN-US-248-space-scale-quota-retention.md)                                     | High   | 阶段 4 | —                                                             |
| [ADMIN-US-259 空间审计日志](../stories/collaboration/ADMIN-US-259-space-audit-log.md)                                                         | Medium | 阶段 5 | ADMIN-US-213 AC#2（审计的呈现与入口位置）                     |

### [ADMIN-EPIC-008](../epics/ADMIN-EPIC-008.md) 分支与工作树

保存即有分支，随时知道自己在哪条分支上，能整理、交接、更新、回看；需要时并行处理另一条分支。

| 故事                                                                                                                                                            | 优先级 | 阶段   | 承接的旧验收                                                          |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ------ | --------------------------------------------------------------------- |
| [ADMIN-US-249 工作分支：保存即有分支与顶栏分支芯片](../stories/collaboration/ADMIN-US-249-working-branch-and-branch-chip.md)                                    | High   | 阶段 1 | ADMIN-US-205 AC#2、AC#4、AC#7；ADMIN-US-221 AC#6                      |
| [ADMIN-US-250 本机一致性保护：多标签页、切换与导入期间不写错分支、撤销边界](../stories/collaboration/ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md) | High   | 阶段 1 | —                                                                     |
| [ADMIN-US-251 升级不丢工作：存量任务、本机记录与待确认请求](../stories/collaboration/ADMIN-US-251-upgrade-existing-tasks-ledger-pending.md)                     | Medium | 阶段 1 | —                                                                     |
| [ADMIN-US-252 离线开工](../stories/collaboration/ADMIN-US-252-offline-start.md)                                                                                 | Medium | 阶段 2 | ADMIN-US-206 AC#3                                                     |
| [ADMIN-US-253 分支管理：列表、改名、归档、恢复与删除](../stories/collaboration/ADMIN-US-253-branch-management.md)                                               | High   | 阶段 5 | —                                                                     |
| [ADMIN-US-254 团队分支：看见同事在改什么，并能移交](../stories/collaboration/ADMIN-US-254-team-branches-transfer.md)                                            | Medium | 阶段 5 | ADMIN-US-215 AC#1（位置信息增加所在分支）                             |
| [ADMIN-US-255 看得懂的差异与冲突处理](../stories/collaboration/ADMIN-US-255-readable-diff-conflict-resolution.md)                                               | High   | 阶段 4 | ADMIN-US-211 AC#3、AC#7（界面呈现）；ADMIN-US-210 AC#1（呈现方式）    |
| [ADMIN-US-256 更新分支：把主干新版本并进仅在此设备或未送审的分支](../stories/collaboration/ADMIN-US-256-update-branch-local-or-unreviewed.md)                   | High   | 阶段 4 | ADMIN-US-211 AC#3（冲突裁决可前移到更新分支，合并预览阶段的裁决保留） |
| [ADMIN-US-257 接替已送审的分支并留痕](../stories/collaboration/ADMIN-US-257-succeed-reviewed-branch-with-trace.md)                                              | Medium | 阶段 5 | ADMIN-US-207 AC#7（接替时变更请求随分支保留；分叉另存时仍不改指）     |
| [ADMIN-US-258 版本历史、对比与恢复](../stories/collaboration/ADMIN-US-258-version-history-compare-restore.md)                                                   | Medium | 阶段 5 | ADMIN-US-213 AC#7（时间线呈现）                                       |
| [ADMIN-US-260 工作树：为另一条分支开独立编辑位并集中管理](../stories/collaboration/ADMIN-US-260-worktree-parallel-editing-management.md)                        | High   | 阶段 5 | —                                                                     |

### [ADMIN-EPIC-009](../epics/ADMIN-EPIC-009.md) 主干保护与审核精简

小团队推送即生效，严肃数据走审核；作者一步送审，审核者一屏完成。

| 故事                                                                                                                                           | 优先级 | 阶段   | 承接的旧验收                                                                                   |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ------ | ---------------------------------------------------------------------------------------------- |
| [ADMIN-US-261 直接推送到主干](../stories/collaboration/ADMIN-US-261-direct-push-to-main.md)                                                    | High   | 阶段 4 | ADMIN-US-212 AC#4（免审批合并的入口形态）                                                      |
| [ADMIN-US-262 一步送审与请求合并](../stories/collaboration/ADMIN-US-262-one-step-submit-request-merge.md)                                      | High   | 阶段 6 | ADMIN-US-207 AC#1、AC#2、AC#3；ADMIN-US-211 AC#5（手动请求生成合并预览）                       |
| [ADMIN-US-263 审核一屏完成：合并条件清单、批准并合并与自动合并](../stories/collaboration/ADMIN-US-263-single-screen-review-merge-checklist.md) | High   | 阶段 6 | ADMIN-US-216 AC#5（审核者手选阶段）；ADMIN-US-208 AC#1（四页签布局）                           |
| [ADMIN-US-264 主干无冲突前进时保留已有批准（空间开关）](../stories/collaboration/ADMIN-US-264-keep-approvals-on-clean-advance.md)              | Low    | 阶段 6 | ADMIN-US-209 AC#3、ADMIN-US-212 AC#3 与 AC#11、ADMIN-US-216 AC#3（仅在开关开启时按本故事修订） |
| [ADMIN-US-265 变更请求收件箱、通知与在线成员进入外壳](../stories/collaboration/ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)   | Medium | 阶段 6 | ADMIN-US-214 AC#1（入口位置与新增类型）；ADMIN-US-215 AC#1（入口位置）                         |

### [ADMIN-EPIC-010](../epics/ADMIN-EPIC-010.md) 个人空间合一

每个账号自带一个能上云的个人空间，旧本机数据由用户决定何时搬入。

| 故事                                                                                                                                 | 优先级 | 阶段   | 承接的旧验收                                                      |
| ------------------------------------------------------------------------------------------------------------------------------------ | ------ | ------ | ----------------------------------------------------------------- |
| [ADMIN-US-266 个人空间：每个账号自带、推送即上云](../stories/collaboration/ADMIN-US-266-personal-space.md)                           | Medium | 阶段 8 | —                                                                 |
| [ADMIN-US-267 旧本机数据搬入个人空间与工作台库下线](../stories/collaboration/ADMIN-US-267-migrate-local-data-into-personal-space.md) | Medium | 阶段 8 | ADMIN-US-222 AC#1（工作台库的定位改为个人空间库；按身份分库保留） |
| [ADMIN-US-268 备份恢复与云端对账](../stories/collaboration/ADMIN-US-268-backup-restore-cloud-reconcile.md)                           | Low    | 阶段 8 | ADMIN-US-222 AC#7（扩展为空间副本）                               |

## 分阶段交付

每个阶段结束产品都自洽、可演示；阶段 1～6 不依赖平台新能力。

### 阶段 0：定案、验收基座与技术验证

产品负责人确认通道、推送语义与推翻清单；登记 D-14～D-24、契约草案、五个 Epic 与全部故事；产出旧 AC 逐行对照表；根需求同批改写并为平台缺口立故事；十项技术验证出结论。

- 故事：[ADMIN-US-225](../stories/collaboration/ADMIN-US-225-fullstack-acceptance-base-evidence-continuity.md)、[ADMIN-US-226](../stories/collaboration/ADMIN-US-226-tech-validation-platform-gap-stories.md)
- 出口：三端在一次性栈上跑通现有主流程与一次真实非零冲突合并；十项验证各有结论与改期方案；工作树有去留结论；需求门禁通过。

### 阶段 1：新模型最小闭环

进入空间 → 直接编辑 → 推送 → 另一账号拉取可见。空间由种子或脚本预置；审核与合并沿用旧界面（已换新术语），放在空间路由下。不依赖平台新能力。

- 故事：[ADMIN-US-227](../stories/collaboration/ADMIN-US-227-sync-workbench-kernel-bindings-header.md)、[ADMIN-US-228](../stories/collaboration/ADMIN-US-228-terminology-switch-e2e-migration.md)、[ADMIN-US-237](../stories/collaboration/ADMIN-US-237-space-switcher-routes-restore.md)、[ADMIN-US-238](../stories/collaboration/ADMIN-US-238-team-space-entity-pages.md)、[ADMIN-US-249](../stories/collaboration/ADMIN-US-249-working-branch-and-branch-chip.md)、[ADMIN-US-250](../stories/collaboration/ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md)、[ADMIN-US-251](../stories/collaboration/ADMIN-US-251-upgrade-existing-tasks-ledger-pending.md)、[ADMIN-US-229](../stories/collaboration/ADMIN-US-229-explicit-push.md)、[ADMIN-US-230](../stories/collaboration/ADMIN-US-230-explicit-pull-visible.md)
- 出口：两个账号在三端演示：保存即有分支 → 推送（确认条）→ 合并 → 对方 ↓N 增加 → 拉取后列表可见；刷新恢复空间与分支；多轮推拉后主干镜像无本机修改；存量任务升级后数量一致。

### 阶段 2：同步中心与出错路径

推拉前可自查，分叉、结果不确定、会话过期、合并之后、本机副本异常都有出路；退出前拦截；离线可开工；首次载入有进度。

- 故事：[ADMIN-US-231](../stories/collaboration/ADMIN-US-231-sync-center.md)、[ADMIN-US-232](../stories/collaboration/ADMIN-US-232-needs-attention-divergence-uncertain-session.md)、[ADMIN-US-234](../stories/collaboration/ADMIN-US-234-device-only-content-protection.md)、[ADMIN-US-235](../stories/collaboration/ADMIN-US-235-after-merge-local-landing.md)、[ADMIN-US-236](../stories/collaboration/ADMIN-US-236-local-copy-self-check-repair.md)、[ADMIN-US-239](../stories/collaboration/ADMIN-US-239-first-load-offline-import-local.md)、[ADMIN-US-252](../stories/collaboration/ADMIN-US-252-offline-start.md)
- 出口：演示一次分叉被拒并处置、一次结果不确定不阻塞其他分支、有未推送修改时退出被拦截、离线新建的分支联网后推送成功；空间仍由种子或脚本预置。

### 阶段 3：不同账号不同功能与团队自助

五个角色看到不同的菜单、路由与入口；管理员在设置页选主干保护；新账号自助创建空间并按角色邀请同事。

- 故事：[ADMIN-US-241](../stories/collaboration/ADMIN-US-241-role-presets-member-management.md)、[ADMIN-US-242](../stories/collaboration/ADMIN-US-242-role-based-visibility.md)、[ADMIN-US-233](../stories/collaboration/ADMIN-US-233-permission-change-feedback.md)、[ADMIN-US-243](../stories/collaboration/ADMIN-US-243-space-settings-protection-stages.md)、[ADMIN-US-244](../stories/collaboration/ADMIN-US-244-self-serve-team-space-lifecycle.md)、[ADMIN-US-245](../stories/collaboration/ADMIN-US-245-role-based-invite-landing-card.md)、[ADMIN-US-240](../stories/collaboration/ADMIN-US-240-first-use-guidance-empty-states.md)
- 出口：五个预置账号在三端的差异有用例证据，绕过界面的命令被拒；新账号不经运维完成创建空间 → 邀请 → 对方加入；自助建空间通过安全评审。

### 阶段 4：冲突看得懂、分支可更新、直接推送

冲突用业务语言逐项选择；带不进的主干变化一键并入；直接推送空间里推送即进入主干。

- 故事：[ADMIN-US-255](../stories/collaboration/ADMIN-US-255-readable-diff-conflict-resolution.md)、[ADMIN-US-256](../stories/collaboration/ADMIN-US-256-update-branch-local-or-unreviewed.md)、[ADMIN-US-248](../stories/collaboration/ADMIN-US-248-space-scale-quota-retention.md)、[ADMIN-US-261](../stories/collaboration/ADMIN-US-261-direct-push-to-main.md)
- 出口：直接推送空间两账号演示「推送 → 对方拉取可见」，同字段冲突被整笔拦下并人工选择后成功；规模复测在预算内，否则 ADMIN-US-261 不进入本轮。

### 阶段 5：分支与工作树一等公民

改名、归档、删除、移交；看见同事在改什么；已送审的分支也能跟上主干且留痕；历史可回看、审计可读；通过阶段 0 的三项前置后，为另一条分支开工作树并行编辑。

- 故事：[ADMIN-US-253](../stories/collaboration/ADMIN-US-253-branch-management.md)、[ADMIN-US-254](../stories/collaboration/ADMIN-US-254-team-branches-transfer.md)、[ADMIN-US-257](../stories/collaboration/ADMIN-US-257-succeed-reviewed-branch-with-trace.md)、[ADMIN-US-258](../stories/collaboration/ADMIN-US-258-version-history-compare-restore.md)、[ADMIN-US-259](../stories/collaboration/ADMIN-US-259-space-audit-log.md)、[ADMIN-US-260](../stories/collaboration/ADMIN-US-260-worktree-parallel-editing-management.md)
- 出口：分支生命周期全流程可演示；含真实冲突的接替在三端有证据且变更请求不断链；移交后原所有者不能批准；两个标签页分别在两条分支上编辑与推送互不影响（或已有「本轮不交付」的确认）。

### 阶段 6：审核精简

作者一步送审，审核者一屏完成并看得见还差什么；通知与在线成员进顶栏；可按空间开启批准保留。

- 故事：[ADMIN-US-262](../stories/collaboration/ADMIN-US-262-one-step-submit-request-merge.md)、[ADMIN-US-263](../stories/collaboration/ADMIN-US-263-single-screen-review-merge-checklist.md)、[ADMIN-US-265](../stories/collaboration/ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)、[ADMIN-US-264](../stories/collaboration/ADMIN-US-264-keep-approvals-on-clean-advance.md)
- 出口：创建者推送并送审 → 受邀者批准并合并，以及反方向，各在三端演示；无人可批准时清单给出出路；批准保留开关默认关闭且存量空间行为未变。

### 阶段 7：空间增强

实体接入空间有声明与升级路径；团队空间有搜索与概览。

- 故事：[ADMIN-US-246](../stories/collaboration/ADMIN-US-246-entity-space-declaration-schema-rollout.md)、[ADMIN-US-247](../stories/collaboration/ADMIN-US-247-team-space-search-dashboard.md)
- 出口：planning 夹具按文档接入并跑通；ADMIN-US-226 判定不通过的项按结论保持 Blocked 或由产品负责人确认不交付。

### 阶段 8：个人空间合一（需产品负责人单独确认）

每个账号自带个人空间，旧本机数据由用户决定何时搬入，工作台库下线，备份与云端可对账。

- 故事：[ADMIN-US-266](../stories/collaboration/ADMIN-US-266-personal-space.md)、[ADMIN-US-267](../stories/collaboration/ADMIN-US-267-migrate-local-data-into-personal-space.md)、[ADMIN-US-268](../stories/collaboration/ADMIN-US-268-backup-restore-cloud-reconcile.md)
- 出口：个人空间里完成编辑 → 推送 → 另一台设备拉取；旧数据预览后导入且不自动上传；ADMIN-US-001～004、101、102 的既有用例在个人空间上逐条通过。

## 旧故事处置

30 条已交付故事保持 Done 留档（D-23）。下表是处置方向；逐条旧 AC 的「保留 / 由哪条新 AC 接替 / 作废及理由」对照表由 ADMIN-US-225 产出。接替注记在接替故事交付的同一个 PR 里加到旧 AC 旁，现在不改旧故事。

| 旧故事                                                                                    | 处置           | 接替故事                                                                                                                                                                                                                                                                                                                                                                                                                      | 说明                                                                                                                                                                                   |
| ----------------------------------------------------------------------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [ADMIN-US-001](../stories/platform/ADMIN-US-001-application-requirements.md)              | 保留           | —                                                                                                                                                                                                                                                                                                                                                                                                                             | 需求治理不变；新故事按现有门禁登记。                                                                                                                                                   |
| [ADMIN-US-002](../stories/platform/ADMIN-US-002-application-configuration.md)             | 保留           | —                                                                                                                                                                                                                                                                                                                                                                                                                             | ADMIN-US-237、ADMIN-US-242 改动菜单构建与路由，交付时复验 AC#1、AC#2；阶段 8 由 ADMIN-US-267 在个人空间上复验。                                                                        |
| [ADMIN-US-003](../stories/platform/ADMIN-US-003-client-i18n.md)                           | 保留           | —                                                                                                                                                                                                                                                                                                                                                                                                                             | 新界面文案进词条目录（ADMIN-US-227、ADMIN-US-228）；阶段 8 复验。                                                                                                                      |
| [ADMIN-US-004](../stories/platform/ADMIN-US-004-product-requirements.md)                  | 保留           | —                                                                                                                                                                                                                                                                                                                                                                                                                             | 产品根需求与门禁不变。                                                                                                                                                                 |
| [ADMIN-US-101](../stories/domain/ADMIN-US-101-replace-sample-domain.md)                   | 部分 AC 被接替 | [ADMIN-US-246](../stories/collaboration/ADMIN-US-246-entity-space-declaration-schema-rollout.md)                                                                                                                                                                                                                                                                                                                              | AC#1 的注册步骤增加「进空间 / 仅本机」声明→ADMIN-US-246；AC#2、#3 保留。                                                                                                               |
| [ADMIN-US-102](../stories/domain/ADMIN-US-102-custom-pages-navigation.md)                 | 保留           | —                                                                                                                                                                                                                                                                                                                                                                                                                             | ADMIN-US-242 增加自定义页面可声明所需权限并在本机数据下照常显示，原 AC 继续成立。                                                                                                      |
| [ADMIN-US-201](../stories/collaboration/ADMIN-US-201-supabase-email-otp-session.md)       | 保留           | —                                                                                                                                                                                                                                                                                                                                                                                                                             | 会话矩阵不变；ADMIN-US-232 补会话过期时同步组的呈现，ADMIN-US-234 补退出前拦截。正文过期叙述另行清理。                                                                                 |
| [ADMIN-US-202](../stories/collaboration/ADMIN-US-202-team-membership-workspace.md)        | 部分 AC 被接替 | [ADMIN-US-237](../stories/collaboration/ADMIN-US-237-space-switcher-routes-restore.md)、[ADMIN-US-244](../stories/collaboration/ADMIN-US-244-self-serve-team-space-lifecycle.md)、[ADMIN-US-245](../stories/collaboration/ADMIN-US-245-role-based-invite-landing-card.md)                                                                                                                                                     | #2、#3→ADMIN-US-237（#2 的无团队等待邀请另由 ADMIN-US-244 增加自助路径）；#1 的界面呈现→ADMIN-US-245。#4～#11 保留，其中 #6 的原子接受语义在 ADMIN-US-245 里重申，#10 初始化脚本保留。 |
| [ADMIN-US-203](../stories/collaboration/ADMIN-US-203-permission-server-isolation.md)      | 部分 AC 被接替 | [ADMIN-US-241](../stories/collaboration/ADMIN-US-241-role-presets-member-management.md)、[ADMIN-US-242](../stories/collaboration/ADMIN-US-242-role-based-visibility.md)                                                                                                                                                                                                                                                       | #1 界面呈现→ADMIN-US-241；#7→ADMIN-US-242。#2～#6、#8 保留。                                                                                                                           |
| [ADMIN-US-204](../stories/collaboration/ADMIN-US-204-local-context-explicit-import.md)    | 部分 AC 被接替 | [ADMIN-US-237](../stories/collaboration/ADMIN-US-237-space-switcher-routes-restore.md)、[ADMIN-US-239](../stories/collaboration/ADMIN-US-239-first-load-offline-import-local.md)                                                                                                                                                                                                                                              | #1、#2→ADMIN-US-239；#5→ADMIN-US-237（含不借其他标签页内存越过锁定）。#3、#4、#6、#7 保留。                                                                                            |
| [ADMIN-US-205](../stories/collaboration/ADMIN-US-205-task-draft-continuous-editing.md)    | 整体被接替     | [ADMIN-US-229](../stories/collaboration/ADMIN-US-229-explicit-push.md)、[ADMIN-US-238](../stories/collaboration/ADMIN-US-238-team-space-entity-pages.md)、[ADMIN-US-249](../stories/collaboration/ADMIN-US-249-working-branch-and-branch-chip.md)                                                                                                                                                                             | #1、#3、#6→ADMIN-US-238；#2、#4、#7→ADMIN-US-249；#5、#8、#9→ADMIN-US-229。                                                                                                            |
| [ADMIN-US-206](../stories/collaboration/ADMIN-US-206-draft-sync-offline-recovery.md)      | 整体被接替     | [ADMIN-US-229](../stories/collaboration/ADMIN-US-229-explicit-push.md)、[ADMIN-US-230](../stories/collaboration/ADMIN-US-230-explicit-pull-visible.md)、[ADMIN-US-232](../stories/collaboration/ADMIN-US-232-needs-attention-divergence-uncertain-session.md)、[ADMIN-US-237](../stories/collaboration/ADMIN-US-237-space-switcher-routes-restore.md)、[ADMIN-US-252](../stories/collaboration/ADMIN-US-252-offline-start.md) | #1、#4、#10、#11→ADMIN-US-229；#2、#6→ADMIN-US-230；#3→ADMIN-US-252；#5、#8、#9→ADMIN-US-232；#7→ADMIN-US-237。                                                                        |
| [ADMIN-US-207](../stories/collaboration/ADMIN-US-207-data-pr-lifecycle.md)                | 部分 AC 被接替 | [ADMIN-US-235](../stories/collaboration/ADMIN-US-235-after-merge-local-landing.md)、[ADMIN-US-257](../stories/collaboration/ADMIN-US-257-succeed-reviewed-branch-with-trace.md)、[ADMIN-US-262](../stories/collaboration/ADMIN-US-262-one-step-submit-request-merge.md)                                                                                                                                                       | #1～#3→ADMIN-US-262；#5 的后续去向→ADMIN-US-235；#7 增补接替情形→ADMIN-US-257（分叉另存仍不改指）。#4、#6 保留。                                                                       |
| [ADMIN-US-208](../stories/collaboration/ADMIN-US-208-data-pr-discussion-comments.md)      | 部分 AC 被接替 | [ADMIN-US-263](../stories/collaboration/ADMIN-US-263-single-screen-review-merge-checklist.md)                                                                                                                                                                                                                                                                                                                                 | #1 四页签布局与评论入口→ADMIN-US-263。#2～#8 保留；#2「能回到对应版本的值」在 ADMIN-US-257 里对接替情形重新验收。                                                                      |
| [ADMIN-US-209](../stories/collaboration/ADMIN-US-209-review-approval.md)                  | 部分 AC 被接替 | [ADMIN-US-264](../stories/collaboration/ADMIN-US-264-keep-approvals-on-clean-advance.md)                                                                                                                                                                                                                                                                                                                                      | #1～#12 默认全部保留；仅当空间开启批准保留开关时 #3 按 ADMIN-US-264 修订。审核资格在 ADMIN-US-254 收紧，不放宽任何一条。                                                               |
| [ADMIN-US-210](../stories/collaboration/ADMIN-US-210-diff-checks.md)                      | 部分 AC 被接替 | [ADMIN-US-255](../stories/collaboration/ADMIN-US-255-readable-diff-conflict-resolution.md)                                                                                                                                                                                                                                                                                                                                    | #1 的呈现方式→ADMIN-US-255。#2～#8 保留。                                                                                                                                              |
| [ADMIN-US-211](../stories/collaboration/ADMIN-US-211-three-way-conflict-preview.md)       | 部分 AC 被接替 | [ADMIN-US-255](../stories/collaboration/ADMIN-US-255-readable-diff-conflict-resolution.md)、[ADMIN-US-256](../stories/collaboration/ADMIN-US-256-update-branch-local-or-unreviewed.md)、[ADMIN-US-262](../stories/collaboration/ADMIN-US-262-one-step-submit-request-merge.md)                                                                                                                                                | #3、#7 的界面→ADMIN-US-255，#3 的裁决可前移→ADMIN-US-256；#5→ADMIN-US-262。#1、#2、#4、#6、#8、#9 保留。                                                                               |
| [ADMIN-US-212](../stories/collaboration/ADMIN-US-212-authorized-atomic-merge.md)          | 部分 AC 被接替 | [ADMIN-US-261](../stories/collaboration/ADMIN-US-261-direct-push-to-main.md)、[ADMIN-US-264](../stories/collaboration/ADMIN-US-264-keep-approvals-on-clean-advance.md)                                                                                                                                                                                                                                                        | #4 的入口形态→ADMIN-US-261；#3、#11 仅在开关开启时按 ADMIN-US-264 修订。#1、#2 的服务端校验语义保留，入口变化只换用例定位、不加注；#5～#10 保留。                                      |
| [ADMIN-US-213](../stories/collaboration/ADMIN-US-213-history-audit-restore.md)            | 部分 AC 被接替 | [ADMIN-US-258](../stories/collaboration/ADMIN-US-258-version-history-compare-restore.md)、[ADMIN-US-259](../stories/collaboration/ADMIN-US-259-space-audit-log.md)                                                                                                                                                                                                                                                            | #7→ADMIN-US-258；#2 的呈现与入口→ADMIN-US-259。#4 的落点（另开一条新分支）保留，只改称呼；#1、#3、#5、#6、#8 保留。                                                                    |
| [ADMIN-US-214](../stories/collaboration/ADMIN-US-214-comment-notifications.md)            | 部分 AC 被接替 | [ADMIN-US-265](../stories/collaboration/ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)                                                                                                                                                                                                                                                                                                                         | #1 的入口位置与类型→ADMIN-US-265。#2～#5 保留。                                                                                                                                        |
| [ADMIN-US-215](../stories/collaboration/ADMIN-US-215-presence.md)                         | 部分 AC 被接替 | [ADMIN-US-254](../stories/collaboration/ADMIN-US-254-team-branches-transfer.md)、[ADMIN-US-265](../stories/collaboration/ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)                                                                                                                                                                                                                                        | #1 的位置信息→ADMIN-US-254、入口位置→ADMIN-US-265。#2～#6 保留。                                                                                                                       |
| [ADMIN-US-216](../stories/collaboration/ADMIN-US-216-multi-level-approval.md)             | 部分 AC 被接替 | [ADMIN-US-243](../stories/collaboration/ADMIN-US-243-space-settings-protection-stages.md)、[ADMIN-US-263](../stories/collaboration/ADMIN-US-263-single-screen-review-merge-checklist.md)、[ADMIN-US-264](../stories/collaboration/ADMIN-US-264-keep-approvals-on-clean-advance.md)                                                                                                                                            | #4→ADMIN-US-243；#5→ADMIN-US-263；#3 仅在开关开启时按 ADMIN-US-264 修订（即 #7 要求的另行修订）。#1、#2、#6、#7 保留。                                                                 |
| [ADMIN-US-217](../stories/collaboration/ADMIN-US-217-production-deployment-operations.md) | 保留           | —                                                                                                                                                                                                                                                                                                                                                                                                                             | 每条带迁移的新故事交付时复验迁移幂等、目录快照与回滚手册；ADMIN-US-248 复测规模预算。                                                                                                  |
| [ADMIN-US-218](../stories/collaboration/ADMIN-US-218-delta-commits-bounded-cost.md)       | 保留           | —                                                                                                                                                                                                                                                                                                                                                                                                                             | 有界命令成本对全部新命令适用；正文过期叙述另行清理。                                                                                                                                   |
| [ADMIN-US-219](../stories/collaboration/ADMIN-US-219-supabase-native-read-realtime.md)    | 部分 AC 被接替 | [ADMIN-US-230](../stories/collaboration/ADMIN-US-230-explicit-pull-visible.md)                                                                                                                                                                                                                                                                                                                                                | #7 的「恢复后补齐」限定为元数据面，数据面→ADMIN-US-230。#1～#6 保留。                                                                                                                  |
| [ADMIN-US-220](../stories/collaboration/ADMIN-US-220-supabase-only-deployment.md)         | 保留           | —                                                                                                                                                                                                                                                                                                                                                                                                                             | 专用角色权限清单因 ADMIN-US-244、ADMIN-US-253 更新后复验 AC#4；只部署 Supabase 即可运行不变。                                                                                          |
| [ADMIN-US-221](../stories/collaboration/ADMIN-US-221-task-drafts-on-working-tree.md)      | 部分 AC 被接替 | [ADMIN-US-238](../stories/collaboration/ADMIN-US-238-team-space-entity-pages.md)、[ADMIN-US-249](../stories/collaboration/ADMIN-US-249-working-branch-and-branch-chip.md)、[ADMIN-US-260](../stories/collaboration/ADMIN-US-260-worktree-parallel-editing-management.md)                                                                                                                                                      | #2→ADMIN-US-238；#6→ADMIN-US-249；Out of Scope 的并行编辑→ADMIN-US-260。#1、#3、#4、#5 保留。                                                                                          |
| [ADMIN-US-222](../stories/collaboration/ADMIN-US-222-identity-bound-local-databases.md)   | 部分 AC 被接替 | [ADMIN-US-267](../stories/collaboration/ADMIN-US-267-migrate-local-data-into-personal-space.md)、[ADMIN-US-268](../stories/collaboration/ADMIN-US-268-backup-restore-cloud-reconcile.md)                                                                                                                                                                                                                                      | 仅阶段 8 经确认后生效：#1 的定位→ADMIN-US-267；#7→ADMIN-US-268。#2～#6、#8 保留，其中 #6（旧设备共用库不打开、不迁移、不删除）不受影响。                                               |
| [ADMIN-US-223](../stories/collaboration/ADMIN-US-223-platform-supabase-session.md)        | 保留           | —                                                                                                                                                                                                                                                                                                                                                                                                                             | 平台会话层不变；ADMIN-US-234 复用其退出守卫。                                                                                                                                          |
| [ADMIN-US-224](../stories/collaboration/ADMIN-US-224-team-database-standard-grants.md)    | 保留           | —                                                                                                                                                                                                                                                                                                                                                                                                                             | AC#1～#8 全部保留，#6 继续作为单通道的验收断言。评估结论与 Out of Scope 不是 AC：分别由 ADMIN-US-242（入口改读快照）与 ADMIN-US-254（查看他人分支）承接，在正文注明。                  |

## 决策与契约改动

| 决策                                                   | 结论                                                                                                                                                                                                                                                                                                                                                                                                         | 修订或取代                                                                                                                                                                                                           |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D-14 单一数据通道                                      | 全产品数据只走提交交换 + 服务端权威合并；不部署日志同步与 RLS 直写；个人空间同样走这条通道。协作私有包按本蓝图演进。                                                                                                                                                                                                                                                                                         | D-11 第 3 条「平台交付前协作包保持现状」；根 epic-015 已定边界「Admin 现有协作链路不动」与非目标「改写 Admin 现有的 PR 协作链路」的措辞；根 epic-017 对契约 C02～C06 文本的引用与「先有平台、后迁 Admin 前保持现状」 |
| D-15 显式同步的词汇、计量与边界                        | 用户动词为 保存 / 推送 / 拉取，不暴露「存为版本」。↑N 按记录计、↓N 按主干位置差计且不按作者排除。业务数据进出显式，元数据自动刷新，联网恢复不自动推送。例外：自己触发的直接推送或合并成功后本机主干快进到该版本。待办入口按 IA 的分工表，同一事件只进一处。                                                                                                                                                  | D-06 第 1 条；契约 C02 的五状态词汇；ADMIN-US-206「同步」合一命令                                                                                                                                                    |
| D-16 主干、工作分支与本机主干保护                      | 「任务」升格为「分支」。所有成员（含只读）常驻主干头上的一条子分支，保存第一条修改时它得到名字；主干镜像不作为界面可见的激活分支。拉取与切换在跨标签页锁与遮罩下进行；每次导入、推送成功、切分支后清撤销栈；主干镜像被写脏或导入前像不符时检测并走修复，不静默丢弃。空间有三档主干保护。                                                                                                                     | D-06 前言「不能压缩成一个发布按钮」；D-06 第 2 条；ADMIN-US-205「点开始修改并填任务名称才创建任务」                                                                                                                  |
| D-17 空间成为外壳的数据面，阶段 1 即切到新模型最小闭环 | 团队空间作为新增路由子树进入外壳，/collaboration 解散；阶段 1 一次交付空间、实体页、工作分支与显式推拉，不设过渡形态。工作台库在阶段 8 经确认后并入个人空间。                                                                                                                                                                                                                                                | D-08；D-10 账号菜单里的「团队协作入口」；ADMIN-US-222 对工作台库的定位（仅阶段 8 生效）                                                                                                                              |
| D-18 角色预设与授权来源分工                            | 界面以五个角色预设呈现六项权限，一份常量三处共用；空间内显隐读授权快照，切换器读成员投影并缓存；一张功能权限表驱动三端菜单、路由与入口，可为实体菜单与自定义页面声明所需权限。差异粒度到协作动作与菜单页面级，不做数据范围级。                                                                                                                                                                               | ADMIN-US-224 评估结论「审核 / 合并 / 评论入口不改读授权快照」；外壳菜单对所有账号相同的现状                                                                                                                          |
| D-19 审核绑定与合并权不被便捷入口放宽                  | C04 / C05 / C06 默认不变。合并预览改为惰性重算：主干前进后标「预览待刷新」，由下一个有权的人打开或操作时触发并记为触发者；上传时在同一事务内重算。审批一次只计入一个阶段。「保留已有批准」是独立故事、独立安全评审、默认关闭。分支移交后历任所有者与版本作者都不能审核。                                                                                                                                     | ADMIN-US-207 创建、请求审核、生成候选三步分离；ADMIN-US-216 AC#5 审核者手选阶段；上传与状态变更无条件清空预览的现状                                                                                                  |
| D-20 更新分支用「接替」，两端共用同一份字段级合并      | 把主干新版本带进分支：以最新主干为起点建新分支并重放净变更；已登记的分支由服务端登记接替关系，继承名称与进行中的变更请求，原分支只读留档。冲突判定在客户端直接复用协作包与服务端共用的 mergeRecords。登记时可声明原起点，服务端据此计算「覆盖了主干的更新」并留审计。任务提交单父、合并提交必带预览、任务表只追加不变。                                                                                      | 契约 C03「恢复路径只有另存为新任务」「任务起点不可变」；D-06 第 6 条；服务端「任务只能从当前共享头创建」                                                                                                             |
| D-21 自助建空间走窄口径，前移到阶段 3                  | 自助创建团队空间与自动创建个人空间只经一条定义者函数（只负责工作区行、共享头、版本行三处插入，函数内强制每账号配额与幂等），其余仍由引擎以专用角色写；邮箱验证用用户自己的令牌向 Auth 确认；数据模式清单随函数打包。可信初始化脚本保留。                                                                                                                                                                     | D-06 第 7 条与契约 C01「首版不提供自助创建团队的界面」；ADMIN-US-220 的专用角色权限清单（复验）                                                                                                                      |
| D-22 工作树以三项可验证条件为前置                      | 前置不是「平台发布」，而是：epic-006 对 Admin 场景的准入评审通过；sqlite-wasm 主线程 + IndexedDB 上一连接挂主检出位、一连接挂可写检出位的浏览器级用例通过；可写检出位内导出并上传通过。三项在阶段 0 给出结论：通过则排入阶段 5，不通过则本轮不交付并由产品负责人确认。不做替代实现。                                                                                                                         | ADMIN-US-221 Out of Scope「不用可写检出位并行编辑多个任务」                                                                                                                                                          |
| D-23 旧故事处置与编号口径                              | 30 条已交付故事保持 Done 留档；新故事 ADMIN-US-225～ADMIN-US-268 在 collaboration/ 连续编号，Epic 从 006 起。阶段 0 产出「旧 AC → 新 AC」逐行对照表，每行三选一：保留 / 由某条新 AC 接替 / 作废并给理由。只换入口形态的旧 AC 不加注、只换用例定位；接替注记在接替故事交付的同一个 PR 里添加。不新增状态与 frontmatter 键。根 epic-015 / 017 的措辞与平台缺口故事由 ADMIN-US-226 在根 requirements 立项修改。 | —                                                                                                                                                                                                                    |
| D-24 已推送的分支对空间成员可读，本轮不做私有分支开关  | 分支一经推送，空间内有查看权的成员可读其内容；推送确认条写明这一点。界面列出团队分支，与服务端现状统一。不提供「成员不可见他人分支」开关。                                                                                                                                                                                                                                                                   | ADMIN-US-224 Out of Scope「非作者查看他人分支另起故事评估」；协作包把任务描述为成员私有的说法                                                                                                                        |

契约改动随对应故事交付生效，交付前已交付行为仍以 C01～C06 现文为准：

| 规则                               | 改动                                                                                                                                                                                                                                           |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C01 身份、初始化与邀请             | 删去「匿名本机模式」的过期叙述，以 D-10 为准；允许经窄口径函数自助创建空间；邀请按角色发出，匹配邮箱打开链接后在落地卡片一键加入或拒绝，接受的事务语义不变；成员可退出，最后一名管理员须先移交。                                               |
| C02 保存、推送与覆盖范围           | 状态词汇改为：未保存输入 / 修改（未推送）/ 已推送 / 审核中 / 已进入主干。推送先检查未保存输入，再原子生成版本并上传；空修改不造空版本；重试复用版本标识与幂等键；推送途中新保存的修改仍计入 ↑N。保留「拉取到的变化不能记成拉取者的版本」。     |
| C03 分叉与起点                     | 陈旧上传被拒、双方内容保留不变；出路为「另存为新分支」与「放弃本机修改并跟上」。分支登记起点可为主干第一父链上任一版本，不在链上即拒绝。新增接替：以最新主干为起点的新分支可继承名称与进行中的变更请求，变更请求改指写入审计，原分支只读留档。 |
| C04 合并预览                       | 默认不变。新增惰性重算与「预览待刷新」状态；上传时同一事务内重算。「保留已有批准」开关开启且新旧预览的来源侧净变更与冲突选择完全相同时批准才保留，默认关闭，修改留审计。                                                                       |
| C05 审核聚合                       | 一次批准只计入一个阶段：前置已完成、本人合格、尚未满员的最靠前阶段；同一人不能独自满足两个阶段。审核资格排除变更请求作者、分支当前与历任所有者、来源版本作者。自动合并只能由持有 merge 者开启，合并时复核并记为合并人。                        |
| C06 主干唯一写入入口               | 不变并补充：直接推送也是服务端合并命令，触发者须同时有 edit 与 merge 且空间为零审批阶段；有字段冲突时整笔拒绝、不留半成品。                                                                                                                    |
| C07 同步词汇、计量与显式边界（新） | 术语表；↑N、↓N 的定义与重算时机；徽标数等于清单行数；显式边界及其唯一例外（自己触发的直接推送或合并成功后主干快进并逐条列出）；拉取三种落地方式（跟上 / 自动带入 / 常驻提示加一键更新）；待确认请求只阻塞同一分支；待办入口分工。              |
| C08 空间、角色与授权来源（新）     | 本机库按身份 × 空间派生；空间内显隐读授权快照，切换器读成员投影并缓存；五个角色预设映射；功能权限表；撤权只锁该空间；菜单隐藏不是安全边界，空间内无实体级读隔离。                                                                              |
| C09 分支生命周期与可见性（新）     | 分支状态枚举与允许的转换；改名、归档、恢复、软删除、移交的权限与审计；版本只增不删；已推送分支对有查看权成员可读；直接推送产生的隐式分支默认不列出。                                                                                           |
| C10 主干保护与直接推送（新）       | 三档定义；直接推送的单次上限与超限出路；多次上传时「已上传、尚未进入主干」为可见状态；修改保护级别留审计并对进行中的变更请求重算；个人空间固定为直接推送。                                                                                     |
| C11 工作树（新）                   | 一条分支同一时刻只在一个编辑位打开；工作树内可推送、送审与合并，不能拉取与更新分支；合并成功后提示回主标签页拉取；能力不可用时入口不出现。                                                                                                     |

## 平台缺口与替代做法

以下缺口由 ADMIN-US-226 在根 requirements 立项。除标明阻塞的三条外，产品都有不依赖平台交付的做法；产品故事的 `capabilities` 只引用已存在的平台故事，新编号分配后回填。

| 缺口                                            | 为什么需要                                                                                                                          | 阻塞的故事                                                                                    | 平台交付前的做法                                                                                                                                   |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| 导入提交到非激活分支或分支级写保护              | 导入只落在激活分支，拉取必须临时把主检出位切到主干镜像；实体页常驻且 EntityList 没有外部写闸门，切换窗口内的写入会落在主干上。      | —                                                                                             | 产品用跨标签页锁加遮罩挡住写入，所有成员常驻子分支，并有写脏检测与修复（ADMIN-US-230、ADMIN-US-236、ADMIN-US-250）。代价是每次拉取多两次分支切换。 |
| 选择性提交或超限拆分                            | 提交作用于整棵工作树，单个版本上限 10000 项或 4 MiB，超限没有平台出路。                                                             | —                                                                                             | 产品导出工作树差异、放弃后按批重放并逐批存版本；批量写入口写入前先分批（ADMIN-US-229、ADMIN-US-239、ADMIN-US-267）。                               |
| EntityList 外部只读入参、撤销开关与行装饰位     | 三端 EntityList 的写入口与撤销只按实例与授权派生，没有外部开关与行级装饰位。                                                        | —                                                                                             | 用遮罩与清撤销栈代替开关；行级未推送标记移出本轮，信息在同步中心与侧栏徽标呈现。                                                                   |
| 多标签页共用主检出位的浏览器级证据              | sqlite-wasm 主线程 + IndexedDB 上多个标签页共用主检出位、一方切分支对另一方的影响没有浏览器级验证，也没有平台级的激活分支变更通知。 | —                                                                                             | 产品用广播与 Web Locks 自行协调；ADMIN-US-226 判定并发写不安全时改为同一空间同一时刻只有一个标签页可编辑。                                         |
| 撤销会话清理在刷新后是否仍生效                  | 清撤销栈的入口已存在，但刷新后撤销会话是否从变更日志恢复没有验证。                                                                  | —                                                                                             | 每次连接后也清一次；仍不生效则在根需求立平台故事，期间撤销按钮在团队空间内停用并写原因。                                                           |
| working-tree 库与搜索、活动索引的组合验收       | 团队库今天明确不装搜索与活动索引，同库且随切分支换数据的行为没有验收。                                                              | [ADMIN-US-247](../stories/collaboration/ADMIN-US-247-team-space-search-dashboard.md)          | 团队空间只交付实体页，搜索与概览菜单项不出现，ADMIN-US-247 保持 Blocked。                                                                          |
| working-tree 库的备份恢复组合验收               | 启用提交能力的库做备份恢复在 Admin 没有任何验收。                                                                                   | [ADMIN-US-268](../stories/collaboration/ADMIN-US-268-backup-restore-cloud-reconcile.md)       | 团队与个人空间不提供备份恢复，备份页说明以云端为准，ADMIN-US-268 保持 Blocked。                                                                    |
| 可写检出位在 Admin 场景的准入评审与存储组合证据 | 平台故事写明新的产品场景须按 epic-006 独立评审；现有跨连接证据不在产品固定的 sqlite-wasm 主线程 + IndexedDB 组合上。                | [ADMIN-US-260](../stories/collaboration/ADMIN-US-260-worktree-parallel-editing-management.md) | 不做替代实现：入口不出现，用户切换分支串行处理；由产品负责人确认本轮不交付。                                                                       |
| 可写检出位内导出上传的验证与导入提交            | 导入在可写检出位返回 not_main_checkout；导出与上传在检出位里的行为只读了源码、未运行。                                              | [ADMIN-US-260](../stories/collaboration/ADMIN-US-260-worktree-parallel-editing-management.md) | 导出验证不通过则 ADMIN-US-260 不交付；导入不可用已按「回主标签页拉取」设计，平台交付后另立故事放开。                                               |
| 导入支持已知浅边界                              | 导入不收浅父，首次进入空间必须下载主干全部历史。                                                                                    | —                                                                                             | 首次载入显示进度并可续传（ADMIN-US-239），下发侧按主干位置增量读取（ADMIN-US-248），历史超过阈值时在设置页提示。                                   |
| 工作树变更流与分支汇总                          | 工作树状态只在命令后更新，没有全部分支及各自头、未提交数、领先落后的汇总。                                                          | —                                                                                             | 内核在每次本机写入与命令后重读状态并维护本机记录；领先与落后由产品服务端读取函数返回。                                                             |
| 三端 hook 包装 versionManager                   | 三端绑定只有 useSyncState、useWorkingTree、useWorktrees，不包装分支的建、删、切、对比。                                             | —                                                                                             | 由产品内核统一封装并自带三端薄绑定（ADMIN-US-227），平台交付后替换内部实现。                                                                       |
| 适配器 dropStorage 登记为受支持的移除入口       | 入口已存在，但挂在可能被撤的只读检出位故事名下，没有故事认领「从此设备移除此账户数据」。                                            | —                                                                                             | 在根需求登记前仍调用该入口；若被撤，ADMIN-US-234 的「从此设备移除」保持未交付，不自写按库名删除。                                                  |
| 平台化协作服务端（已登记：平台 US-321 等）      | 提交图远端交换、仅经 PR 写入、成员邀请与协作实时三条平台故事仍是 Backlog；本蓝图继续扩大产品私有服务端。                            | —                                                                                             | 不作前置，继续用产品私有协作包；根 epic-017 同批更新契约引用并登记迁移成本增长。                                                                   |

## 待产品负责人确认的决策

每项都给了推荐做法，故事按推荐写成。前五项影响面最大，建议先定。

### 1. 数据通道：与 dev-rxdb-supabase 对齐到哪一层？

- 推荐：只对齐交互形态，数据仍走提交交换 + 服务端权威合并一条通道（D-14）。
- 若反转：改成日志同步直写：推送即可见，但同字段后写静默覆盖、审核失去约束力、约 15 条已交付故事作废、D-11 第 2 条与根 epic-015 / 017 整体推翻。选双通道：同一对按钮两种冲突承诺、两套契约与服务端。

### 2. 「推送」之后别人能不能拉到？

- 推荐：推送永远推我所在的位置：直接推送空间里有合并权的人推送即进入主干；需要审核的空间推送到我的分支，合并后别人才拉得到。建议用可点的原型确认。
- 若反转：若推送恒为上传到分支：直接推送空间要另设一个进入主干的按钮，与 demo 的预期不符。若任何空间推送都立即生效：等于取消审核。

### 3. 「不同账号看到不同功能」的粒度？

- 推荐：协作动作级 + 菜单与页面级（基于六项权限的界面层声明，写明不是数据隔离）。
- 若反转：若要数据范围级（不同账号看到不同记录或字段）：只能拆空间，或改授权模型并让提交通道支持按分区下发，属于新的平台与服务端能力，不在本轮。

### 4. 本机工作台库是否并入个人空间并上云？

- 推荐：并入，但放在阶段 8、单独确认后执行，旧数据由用户预览后搬入。
- 若反转：保持本机不同步：切换器长期保留「本机数据（未同步）」，个人数据跨设备只能靠备份文件，阶段 8 取消。

### 5. 阶段 1 是否接受一次切到新模型，而不是先在旧协作页上加顶栏按钮？

- 推荐：接受：阶段 1 九条故事合成最小闭环，空间由种子或脚本预置。
- 若反转：先做过渡形态：阶段 1 更小，但拉取没有可见落点、术语要切两次、过渡代码全部丢弃。

### 6. 是否接受「自己推送或合并成功后本机主干自动快进」这一显式边界的例外？

- 推荐：接受，并在结果提示里逐条列出一并落地的他人版本。
- 若反转：不接受则直接推送成功后自己看不到刚推送的结果，必须再点一次拉取；或者要求推送前必须先拉取，多一步。

### 7. 是否向用户暴露「存为版本」这一独立动作？

- 推荐：不暴露。推送即存成版本并上传；只有上传出错时同步中心才出现「上次未完成上传的版本」。
- 若反转：暴露则多一个动词和一种状态，离线可留恢复点，但「修改（未推送）」就要拆成两种说法。

### 8. 新建团队空间的默认主干保护与受邀默认角色？

- 推荐：创建向导问人数：1～2 人预选直接推送，3 人及以上预选需要审核；受邀默认角色为合并者（直接推送空间）或编辑者（需要审核的空间，并由合并条件清单提示无人可批准时的出路）。
- 若反转：一律默认需要审核 + 编辑者：创建者的第一次修改没有人能批准。一律默认直接推送：新团队可能在不知情时没有任何审核。

### 9. 更新分支的实现路线：接替，还是服务端原地合并？

- 推荐：接替（D-20）：不改提交形状，名称与变更请求保留，更新前的版本收进只读历史。
- 若反转：原地合并要放宽提交形状约束并改合并基算法，约两个 XL，回归面覆盖 ADMIN-US-207～ADMIN-US-213 与 ADMIN-US-218。

### 10. 同事已推送的分支是否对全体成员可读？

- 推荐：可读并明示（D-24），本轮不做私有分支开关。
- 若反转：要私有分支：提交需记所属分支，并收紧提交视图、按 ID 读改动、路径与血缘、合并预览、变更请求列表与在线位置等全部读面，另加一次安全评审。

### 11. 主干无冲突前进后已有批准是否保留？

- 推荐：默认不保留；作为独立故事（ADMIN-US-264）按空间显式开启，放在阶段 6 且优先级 Low，可整条取消。
- 若反转：取消 ADMIN-US-264：活跃团队每次别人先合并都要重审。改为默认保留：「批准的内容与合并的内容逐字相同」的保证变弱，须与根 epic-017 的表述对齐。

### 12. 邀请是打开即加入，还是落地卡片点一次加入？

- 推荐：落地卡片一键加入或拒绝，先让受邀人看到空间名、邀请人与角色。
- 若反转：零点击加入更快，但受邀人没有拒绝路径，也不知道自己将获得什么角色。

### 13. 工作树是否按阶段 0 的结论决定去留？

- 推荐：是（D-22）：三项前置通过则排入阶段 5，不通过则本轮不交付，分支管理不受影响。
- 若反转：要求无论如何交付：只能用每个工作树一个本机库之类平台之外的做法，违背无兜底铁律且本机存储成倍增长。

### 14. 旧故事处置、编号口径与根需求修改由谁签字？

- 推荐：按 D-23 执行；根 epic-015 / 017 的改写由产品负责人与平台负责人共同签字。
- 若反转：要「被取代」状态或新字段：先给门禁补支持与回归夹具。要新领域目录：需改约定并分散同一引擎的故事。

### 15. 外壳通用部件的三端落地方式？

- 推荐：一份内核 + 三端同名薄绑定；顶栏部件用一份原生 DOM 挂到三端同一插槽，并公开 testid 契约与替换示例。
- 若反转：三端各写原生组件更贴合各框架，但约六个复杂组件要写三份，长期漂移只能靠用例压住。

## 可裁剪项

- [ADMIN-US-251](../stories/collaboration/ADMIN-US-251-upgrade-existing-tasks-ledger-pending.md) 存量升级：产品尚未上云（D-09 第 6 条、D-12），没有线上用户。若确认没有要保留的本机未同步修改，可缩成「服务端存量任务与变更请求照常显示，本机副本重新载入」。
- [ADMIN-US-264](../stories/collaboration/ADMIN-US-264-keep-approvals-on-clean-advance.md) 批准保留开关：优先级 Low，可整条取消，代价是活跃团队每次别人先合并都要重审。
- [ADMIN-US-260](../stories/collaboration/ADMIN-US-260-worktree-parallel-editing-management.md) 工作树：阶段 0 的三项前置不通过则本轮不交付，分支管理不受影响。
- [ADMIN-US-247](../stories/collaboration/ADMIN-US-247-team-space-search-dashboard.md)、[ADMIN-US-268](../stories/collaboration/ADMIN-US-268-backup-restore-cloud-reconcile.md)：分别受「working-tree 库与搜索同库」「working-tree 库备份恢复」两项平台组合验收阻塞，验证不通过则保持 Blocked。
- [ADMIN-EPIC-010](../epics/ADMIN-EPIC-010.md) 个人空间合一：整体需单独确认。不做则空间切换器长期保留「本机数据（未同步）」，个人数据跨设备只能靠备份文件。

## 风险

- 阶段 1 有九条故事，是本蓝图最大的一次交付；任一条延期都会推迟第一次可演示。缓解：ADMIN-US-238 与 ADMIN-US-249、ADMIN-US-250 同批，ADMIN-US-227 与 ADMIN-US-237 可先行，ADMIN-US-228 的用例迁移与功能并行。
- 每次拉取要切到主干镜像、导入、重建或重放工作分支、再切回，换挂会清实体缓存并重跑全部活查询；万级数据下的延迟未知，ADMIN-US-226 不达标时需平台交付「导入到非激活分支」或改为惰性重建。
- 「拉取即可见」依赖在新起点上重放净变更；删除与修改交叉、唯一键、关联记录的边角若与服务端预览不一致，会出现更新后少一处修改。ADMIN-US-226 的逐字一致验证是 ADMIN-US-230、ADMIN-US-256、ADMIN-US-257、ADMIN-US-261 的共同前提。
- 本机主干保护靠锁、遮罩、清栈与修复四道产品措施，不是平台保证；sqlite-wasm 主线程 + IndexedDB 的跨标签页并发没有浏览器级证据，最坏情况退到同一空间只允许一个标签页编辑。
- 直接推送把合并变成高频：单次复合命令的 Edge CPU 余量很薄，历史与隐式记录线性增长。ADMIN-US-248 的预算不达标时 ADMIN-US-261 与个人空间不进入本轮。
- 自助建空间突破了专用角色不能新建工作区的最小权限设计；需要窄口径函数、函数内配额、审计与独立安全评审。
- 批准保留开关与惰性重算改动前后端共用的批准有效性规则，回归面覆盖 ADMIN-US-207～ADMIN-US-212、ADMIN-US-216；ADMIN-US-264 已拆为独立故事并可整条取消。
- 需求治理面宽：44 条新故事、五个 Epic、十一条决策、十一处契约改动、约 190 行旧 AC 对照表与根需求同步，必须在同一批 PR 里让门禁保持通过；不能拿已漂移的文档当底稿。
- 用例迁移成本高：协作 19 条用例 × 三端依赖旧文案与 testid；阶段 1 一次切换后要保证每条保留的旧 AC 仍有可运行的用例。
- 未推送修改只在单台设备，清浏览器数据即丢；本蓝图只做拦截、导出与提醒，不做云端草稿备份。
- 实时通知不保证送达，↓N 可能滞后；必须在重连、回前台与每次命令后重算并显示上次检查时间。
- 工作树可能在阶段 0 被判定本轮不交付，产品负责人第四项诉求里的工作树部分届时只有分支管理。
- 阶段 8 退役工作台库是一次集中切换，模板的最小部署面随之升到全部协作迁移加命令入口。
- 继续加厚产品私有服务端，日后迁到平台的成本只增不减；提交通道的字段类型限制会成为二次开发者的常见碰壁点。

## 已考虑并否决的做法

- 阶段 1 保留旧协作页，只在上面加顶栏按钮：拉取没有可见的落点，术语要切两次，过渡代码全部丢弃。
- 向用户暴露「提交」作为第三个动词：产品负责人只要推送与拉取，「提交」又与「提交审核」撞词；改为推送即存成版本。
- 服务端原地把主干并入分支并保留原版本链：要放宽提交形状约束并改合并基算法，回归面覆盖 ADMIN-US-207～213 与 ADMIN-US-218；改用接替（D-20）。
- 给「成员能否看到他人分支」做开关：逐一收紧服务端读面的成本随历史增长，只隐藏列表而内容仍可读则是误导；改为明示可读（D-24）。
- 行级「未推送」标记：依赖三端 EntityList 的行装饰位，属于平台缺口；本轮把信息放在同步中心与侧栏徽标。
- 把实体页、工作分支、本机一致性合成一条故事：超过九条验收；改为三条同批交付。
- 系统代发邀请邮件：命令入口走不了 SMTP，新增密钥要进扫描与部署手册；本轮只做复制链接与邀请文案。
- 每个工作树一个本机库：是平台之外的替代实现，违背无兜底铁律，本机存储成倍增长。
