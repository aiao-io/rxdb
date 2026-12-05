# Admin 产品状态总览

故事 YAML `status` 是唯一真相源；本页只做派生索引。`Done` 在实现 PR 内按 AC 证据直接标；停在 `In Review` 的故事要么自己还有未 ✅ 的 AC，要么硬依赖尚未 `Done`。部署与真实邮件相关的验收按 [D-12](decisions.md#d-12验收环境用本地自托管-supabase) 在本地自托管 Supabase 上完成；上云时的复验由 ADMIN-US-270 承载，不是已交付故事的关闭条件。

## 状态汇总

| 状态           | 数量 |
| -------------- | ---: |
| ✅ Done        |   32 |
| 🚧 In Progress |   28 |
| 👀 In Review   |    4 |
| 📝 Backlog     |   12 |
| 🚫 Blocked     |    5 |
| **合计**       |   81 |

## 进行中（28 条）

- [ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](stories/collaboration/ADMIN-US-227-sync-workbench-kernel-bindings-header.md)：内核、三端绑定、停用原因表与替换示例已有实现；D-26 改写（2026-12-01）后顶栏只留全局入口、同步组改为单个同步按钮（先拉取后推送），单按钮、收起六个平台部件、账号只显示头像与对应的浏览器用例未做
- [ADMIN-US-228 术语一次切换与协作用例迁移](stories/collaboration/ADMIN-US-228-terminology-switch-e2e-migration.md)：步骤一已合入（术语表、停用词门禁、留存文案、种子与文档）；步骤二豁免清单已清空，历史分区接上主干版本格式化函数，用例与 testid 迁移清单及其校验已合入；停用词走查与英文一遍未做
- [ADMIN-US-229 顶栏显式推送](stories/collaboration/ADMIN-US-229-explicit-push.md)：步骤一、步骤二已合入（三端用例通过）；D-26 后入口改为同步按钮的推送态与「我的修改」页底部，随 ADMIN-US-227、231 改；AC#4 的客户端登记随 ADMIN-US-249，AC#7 的超限分批是步骤三
- [ADMIN-US-230 顶栏显式拉取：主干落地并立即可见](stories/collaboration/ADMIN-US-230-explicit-pull-visible.md)：拉取主干落地、↓N 与上次检查时间、结果摘要与「查看本次更新」、落后常驻提示、分叉条目、未保存拦截与中途断网续拉已实现；D-26 后入口改为同步按钮的拉取态、待拉取清单移到「我的修改」页的历史页签，待改；已推送与冲突两种落地、跨设备与越权读取的浏览器用例未做
- [ADMIN-US-236 本机副本自检与修复](stories/collaboration/ADMIN-US-236-local-copy-self-check-repair.md)：步骤一、二已合入：位置自检与分类器（只读不写）、主干镜像上有本机修改时的遮罩与需要处理条目、停用原因、轻修复「搬到新分支」（修复包分步续做、离线可做、不下载），单测与集成测试通过；接上同步工作台与「我的修改」页、空间锁的修复动作随后接上；重修复（重新载入本机副本，步骤三至五）未做；三端用例待 e2e 注入方式定下来（ADMIN-US-225 负责人与产品负责人）
- [ADMIN-US-237 进入共享工作台、路由与上下文恢复](stories/collaboration/ADMIN-US-237-space-switcher-routes-restore.md)：D-25 改写（2026-12-01）为进入共享工作台：已有的进入即开库、首次载入与离线进入照用，本机数据横幅已开工；切换器、空间列表与 `/s/:空间` 路由要下线并重定向、业务路由挂到站点根、本机库移到 `/local/…`，新的 AC 都待验收
- [ADMIN-US-238 工作台的实体页](stories/collaboration/ADMIN-US-238-team-space-entity-pages.md)：实体页、只读说明、未保存拦截、筛选入参与记录清单、授权未知已实现；D-28 撤下实体页上方的旧「工作台」面板（上下文条、落后说明与另存进分支菜单）并移除「从本机数据导入…」，单测通过，三端用例已改写待全栈入口复验
- [ADMIN-US-245 邀请：按角色、落地卡片一键加入](stories/collaboration/ADMIN-US-245-role-based-invite-landing-card.md)：AC#18 的独立安全评审已收口（两条发现都已修复并复核为 Resolved）；三端浏览器用例在 `e2e/shell/invite.spec.ts`，2026-12-03 的 React 复跑里两条仍失败，修好之后逐条转 ✅
- [ADMIN-US-246 实体接入工作台：声明、启动期校验与数据模式升级](stories/collaboration/ADMIN-US-246-entity-space-declaration-schema-rollout.md)：步骤一（声明与门禁）已有实现：工作台实体由注册清单派生（planning 随之进入工作台，数据模式编号升到 2，新增锁文件）、启动期校验、清单生成命令与指纹表、服务端清单拒绝加密字段；客户端判定（步骤二）、部署升级（步骤三）与 planning 的文档（步骤四）未做——两步都合入之前不发布改动了数据模式的版本
- [ADMIN-US-249 工作分支：保存即有分支与顶栏分支芯片](stories/collaboration/ADMIN-US-249-working-branch-and-branch-chip.md)：阶段 A、B、C 都已有实现（位置模型、保存即得名、芯片下拉、改名、新建分支与带走修改）；D-25、D-26 后直接推送的例外删去，芯片在平台状态栏插槽（根 US-545）交付后移到底部、菜单加条件主动作；工作分支与芯片下拉、新建分支的浏览器用例已在真栈三端运行通过（react/angular/vue，中文与英文各一遍，2026-12-04）；其余 AC（窄屏、撤销、注入、取回与已合并呈现）的浏览器用例未做
- [ADMIN-US-250 本机一致性保护：多标签页、切换与拉取期间不写错分支、撤销边界](stories/collaboration/ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md)：锁、通道、遮罩与跟随已有实现（单测）；D-25 后遮罩的出路改为经账号菜单进入本机数据；双标签页浏览器用例、事后核对与刷新后的撤销边界未做
- [ADMIN-US-252 离线开工](stories/collaboration/ADMIN-US-252-offline-start.md)：离线保存即有分支、离线新建与切换分支（含下拉写明离线、没取回的分支停用）、以云端确认为准的恢复联网与重试、联网提示 `sync-reconnect`（拉取在推送之前、关闭按工作台记下、跨标签页收起）已实现并有单测；三端浏览器用例 `e2e/shell/offline-start.spec.ts` 已运行通过（react/angular/vue，中文与英文各一遍，2026-12-04），AC#1～AC#3、AC#5～AC#10 通过；AC#4 推送后芯片上的落后数要等已登记分支的落后读取（ADMIN-US-230），保持 ⚠️
- [ADMIN-US-262 一步送审与请求合并](stories/collaboration/ADMIN-US-262-one-step-submit-request-merge.md)：步骤一至三已有实现：送审命令与同一事务重算（服务端合一）；「我的修改」页与分支菜单的主动作、送审对话框、撤回与重新打开（主动作与对话框）；列表与页面的预览待刷新、打开即重算、被请求审核、被请求合并与有新版本三类通知（预览待刷新与通知）。一键合并到主干（步骤四）与退回修改、必须处理的讨论按分支延续（步骤五，AC#13）也已实现；Edge 三档实测在门槛内；独立安全评审三轮共五条发现均已修复并复核为 Resolved（另存为新分支继承拦截项即 AC#14，来源链封顶 100 层）；三端与中英文一遍只差「两个标签页同时送审」一条（本机库跨标签页撞锁，随 ADMIN-US-250）；本机落地随 ADMIN-US-235、分支归档随 ADMIN-US-253
- [ADMIN-US-235 合并之后的本机落地](stories/collaboration/ADMIN-US-235-after-merge-local-landing.md)：步骤一（合并人一侧：限定到这次合并的本机快进、结果提示、跨标签页只落地一次、快进被打断与结果不确定时退回 ↓N、来源分支是当前分支时回到主干）已实现，浏览器用例 `e2e/shell/merge-landing.spec.ts` 在真栈上三端运行通过（react/angular/vue 各 30 用例，界面语言中文与英文各一遍，2026-12-04）；AC#1、AC#6、AC#10 通过；步骤二（作者一侧的检测与回到主干）与步骤三（搬迁）进行中
- [ADMIN-US-255 看得懂的差异与冲突处理](stories/collaboration/ADMIN-US-255-readable-diff-conflict-resolution.md)：步骤一（差异表与取值显示）已实现：按实体分组与条数、系统字段不算修改、500 条分页、取值写法复用平台 `formatEntityFieldValue()`、检查定位；步骤二（冲突处理面板）已实现；三端用例 `e2e/shell/diff-table.spec.ts`、`e2e/shell/conflict-resolution.spec.ts` 在真栈三端运行通过（react/angular/vue，中文与英文各一遍，2026-12-04），AC#1～AC#9 通过
- [ADMIN-US-256 更新分支：把主干新版本并进仅在此设备或未送审的分支](stories/collaboration/ADMIN-US-256-update-branch-local-or-unreviewed.md)：步骤一（服务端）已合入：接替登记命令 `succeed`、迁移与投影、对已被接替分支的拒绝、首次登记声明原起点，退回修改沿接替关系延续与来源链上限对更新同样生效（默认做法，待产品确认）；客户端更新（步骤二至四）已实现，三端浏览器用例在真栈上运行通过（react/angular/vue 各 30 用例，界面语言中文与英文各一遍，2026-12-04）；AC#1 至 AC#8 通过，AC#9（只用键盘走完）与步骤三的超限分批未开始
- [ADMIN-US-258 版本历史、对比与恢复](stories/collaboration/ADMIN-US-258-version-history-compare-restore.md)：三步都已实现：历史页每行的合并人、来源分支与记录数（新读取函数 `admin_commit_change_counts`，一份迁移）、尚未拉取标记、位置选择器与分支的版本；两个版本的净差异对比；纯本机恢复（确认框、仅在此设备的新分支、失败回退与中途被打断的清理）；「我的修改」页的历史页签。单测与真库集成测试通过，三端用例 `e2e/shell/version-history.spec.ts` 在真栈三端运行通过（react/angular/vue，中文与英文各一遍，2026-12-04），AC#1～AC#11 通过，AC#12 有已拍板的偏差（保持现状，见故事证据：分叉时分支版本留在待拉取、进「需要处理」）；旧用例 `collaboration.spec.ts` 的两条恢复用例待改到新入口
- [ADMIN-US-263 审核一屏完成：合并条件清单、批准并合并与自动合并](stories/collaboration/ADMIN-US-263-single-screen-review-merge-checklist.md)：步骤一与步骤二已实现：服务端与客户端共用一份合并条件规则（不改行为），契约测试逐状态比对清单的第一项未满足条件与服务端拒绝码、钉住核对顺序；批准由服务端归入阶段、批准的门、「后续阶段可以审核了」通知与撤销阻塞意见的回避；一屏布局、合并条件清单与结论动作、改动上评论与被提及、被退回修改、已合并三类通知。真栈三端用例与 PostgreSQL 集成层、边缘函数包复跑通过（react/angular/vue 各 30 用例，界面语言中文与英文各一遍，2026-12-04）；AC#1、AC#2、AC#4、AC#8 通过，AC#3 场景一等 ADMIN-US-254，第 3 步（批准并合并与自动合并，AC#5、AC#6）未开始，AC#9（只用键盘与读屏）待补浏览器用例
- [ADMIN-US-269 旧 AC 连续性对照表与证据入口校验](stories/collaboration/ADMIN-US-269-ac-continuity-table-evidence-check.md)：对照表与证据入口校验已随产品根 `test` 运行；登记的全部证据入口通过待全栈用例三端复验
- [ADMIN-US-275 压缩合并：每次合并在主干上只留一个单父版本](stories/collaboration/ADMIN-US-275-squash-merge-single-parent-main.md)：服务端写入、主干判定、读面与客户端追溯已实现；三端全栈用例 18 条通过（2026-12-04），AC#1～AC#5、AC#8、AC#9 通过；AC#6、AC#7 只有服务端层证据
- [ADMIN-US-272 退出工作台与接任](stories/collaboration/ADMIN-US-272-leave-space-succession.md)：退出命令（六项俱全不变式、名下计数、给管理员的成员离开通知）、退出确认框与接任、退出前的拦截与待确认请求核对、退出后的无权访问页已实现，单测与集成测试通过；三端浏览器用例 `e2e/shell/leave-workbench.spec.ts` 已写成待运行；账号菜单里的入口以补丁形式待合入
- [ADMIN-US-233 权限变化的即时反馈](stories/collaboration/ADMIN-US-233-permission-change-feedback.md)：三端用例 permission-change、leave-workbench 大部分通过；Vue 的实时中断用例未过，AC#9 无浏览器用例（✅ 4 / ⚠️ 7 / ⬜ 0）
- [ADMIN-US-234 只在此设备的内容：退出拦截、导出与移除](stories/collaboration/ADMIN-US-234-device-only-content-protection.md)：设备数据的导出与移除用例通过；退出拦截里先去推送的用例与 React 的持久存储申请次数、「我的修改」页详情字段数仍有失败（✅ 3 / ⚠️ 7 / ⬜ 0）
- [ADMIN-US-241 角色预设与成员管理](stories/collaboration/ADMIN-US-241-role-presets-member-management.md)：成员与权限用例三端中英文全部通过；AC#8 的种子与夹具仍在一致性测试的豁免清单里（✅ 8 / ⚠️ 1 / ⬜ 0）
- [ADMIN-US-242 按角色显隐：菜单、路由、顶栏与页面入口同一口径](stories/collaboration/ADMIN-US-242-role-based-visibility.md)：按角色显隐的三端用例通过；AC#2、AC#8 的「我的修改」入口只核对了只读成员，AC#6 只有单测层证据（✅ 6 / ⚠️ 3 / ⬜ 0）
- [ADMIN-US-243 主干保护：三档与审批阶段配置](stories/collaboration/ADMIN-US-243-space-settings-protection-stages.md)：主干保护三档与审批阶段的三端用例通过；AC#3 与故事 262 的打开即重算口径不一致，AC#12 缺真实库并发验证（✅ 12 / ⚠️ 2 / ⬜ 0）
- [ADMIN-US-253 分支管理：列表、改名、归档、恢复与删除](stories/collaboration/ADMIN-US-253-branch-management.md)：只有合并后归档的几条证据，分支管理列表、改名、恢复与删除的 AC 未开始（✅ 0 / ⚠️ 9 / ⬜ 9）
- [ADMIN-US-259 审计日志](stories/collaboration/ADMIN-US-259-space-audit-log.md)：审计日志三端中英文用例通过；升级前旧行类前置只有单测层证据，合并追溯、实时、离线、隔离等 AC 已通过（✅ 5 / ⚠️ 5 / ⬜ 0）

## 待评审（4 条）

- [ADMIN-US-273 新建分支时带走已推送分支上的未推送修改](stories/collaboration/ADMIN-US-273-carry-pushed-branch-changes-to-new-branch.md)：三端全栈用例 18 条通过（2026-12-04），AC#1～AC#7 通过；停在待评审是因为硬依赖 ADMIN-US-229、230、249 尚未 Done
- [ADMIN-US-239 首次载入、离线浏览与从本机数据导入](stories/collaboration/ADMIN-US-239-first-load-offline-import-local.md)：三步都已实现：首次载入的进度页、续传与存储写不下；离线浏览（预取懒加载路由、按应用版本分代的离线缓存与就绪标记、清单落盘、需要联网的说明）；D-28 移除「从本机数据导入…」，导入验收（AC#5～AC#8）改为三端共用的移除回归 `local-import-removed.spec.ts`。AC#9、AC#10 有单测与集成证据，其余三端用例已在全栈入口运行通过（react/angular/vue，中文与英文各一遍，2026-12-04），AC#1～AC#13 通过
- [ADMIN-US-240 首次使用引导与空态](stories/collaboration/ADMIN-US-240-first-use-guidance-empty-states.md)：「还不是成员」页的说明、工作台实体页的空态（三端；D-28 后没有导入入口）与首次保存、首次推送、首次拉取三条说明已实现并有单测；三端浏览器用例 `e2e/shell/first-use.spec.ts` 已运行通过（react/angular/vue，中文与英文各一遍，2026-12-04），AC#1～AC#8 通过。
- [ADMIN-US-251 升级后存量分支与变更请求照常可用](stories/collaboration/ADMIN-US-251-upgrade-existing-tasks-ledger-pending.md)：补上两处缺口（升级后首次载入切回原来激活的分支；找回的旧任务分支在云端我名下时记为已登记、名称取云端），内核与控制器两层单测（`src/client/upgrade.spec.ts`）与 README 升级说明已完成；三端浏览器用例 `e2e/shell/upgrade-existing.spec.ts` 已运行通过（react/angular/vue，中文与英文各一遍，2026-12-04），AC#1～AC#5 通过

## 按 Epic 索引

### ADMIN-EPIC-001 应用模板孵化

- ✅ [ADMIN-US-001 应用需求管理与结构门禁](stories/platform/ADMIN-US-001-application-requirements.md)
- ✅ [ADMIN-US-002 应用标识与存储配置](stories/platform/ADMIN-US-002-application-configuration.md)
- ✅ [ADMIN-US-003 完整客户端国际化接入](stories/platform/ADMIN-US-003-client-i18n.md)
- ✅ [ADMIN-US-004 三端共用产品根需求与统一门禁](stories/platform/ADMIN-US-004-product-requirements.md)
- ✅ [ADMIN-US-101 示例实体替换与元数据贯通](stories/domain/ADMIN-US-101-replace-sample-domain.md)
- ✅ [ADMIN-US-102 自定义页面与导航扩展路径](stories/domain/ADMIN-US-102-custom-pages-navigation.md)

### ADMIN-EPIC-002 认证与团队工作区

- ✅ [ADMIN-US-201 Supabase 邮箱验证码登录与会话恢复](stories/collaboration/ADMIN-US-201-supabase-email-otp-session.md)
- ✅ [ADMIN-US-202 团队邀请、成员与工作区选择](stories/collaboration/ADMIN-US-202-team-membership-workspace.md)
- ✅ [ADMIN-US-203 团队操作权限与服务端隔离](stories/collaboration/ADMIN-US-203-permission-server-isolation.md)
- ✅ [ADMIN-US-204 本地数据上下文隔离与显式导入](stories/collaboration/ADMIN-US-204-local-context-explicit-import.md)
- ✅ [ADMIN-US-205 任务草稿与连续编辑](stories/collaboration/ADMIN-US-205-task-draft-continuous-editing.md)
- ✅ [ADMIN-US-206 草稿云同步、跨设备续作与离线恢复](stories/collaboration/ADMIN-US-206-draft-sync-offline-recovery.md)

### ADMIN-EPIC-003 数据变更中心与合并治理

- ✅ [ADMIN-US-207 数据变更 PR 创建与生命周期](stories/collaboration/ADMIN-US-207-data-pr-lifecycle.md)
- ✅ [ADMIN-US-208 数据 PR 讨论、评论与变更定位](stories/collaboration/ADMIN-US-208-data-pr-discussion-comments.md)
- ✅ [ADMIN-US-209 数据 PR 审核、批准与要求修改](stories/collaboration/ADMIN-US-209-review-approval.md)
- ✅ [ADMIN-US-210 数据差异展示与合并前检查](stories/collaboration/ADMIN-US-210-diff-checks.md)
- ✅ [ADMIN-US-211 三方冲突检测与合并预览](stories/collaboration/ADMIN-US-211-three-way-conflict-preview.md)
- ✅ [ADMIN-US-212 有权限合并与原子提交](stories/collaboration/ADMIN-US-212-authorized-atomic-merge.md)
- ✅ [ADMIN-US-213 提交历史、合并审计与版本恢复草稿](stories/collaboration/ADMIN-US-213-history-audit-restore.md)
- ✅ [ADMIN-US-214 评论通知与增强讨论协作](stories/collaboration/ADMIN-US-214-comment-notifications.md)
- ✅ [ADMIN-US-215 在线成员与当前查看状态](stories/collaboration/ADMIN-US-215-presence.md)
- ✅ [ADMIN-US-216 多级审批与可配置合并规则](stories/collaboration/ADMIN-US-216-multi-level-approval.md)

### ADMIN-EPIC-004 协作后端收敛、部署与运维

- ✅ [ADMIN-US-218 差量提交与有界命令成本](stories/collaboration/ADMIN-US-218-delta-commits-bounded-cost.md)
- ✅ [ADMIN-US-219 协作读取、实时与身份校验改用 Supabase 原生能力](stories/collaboration/ADMIN-US-219-supabase-native-read-realtime.md)
- ✅ [ADMIN-US-220 协作服务只部署 Supabase 即可运行](stories/collaboration/ADMIN-US-220-supabase-only-deployment.md)
- ✅ [ADMIN-US-217 协作服务生产部署与运维闭环](stories/collaboration/ADMIN-US-217-production-deployment-operations.md)
- ✅ [ADMIN-US-221 团队任务草稿落在 RxDB 工作树](stories/collaboration/ADMIN-US-221-task-drafts-on-working-tree.md)
- ⬜ [ADMIN-US-270 托管 Supabase 上线复验](stories/collaboration/ADMIN-US-270-hosted-supabase-reverification.md)（价值待证，决定上云时解锁）

### ADMIN-EPIC-005 Supabase 接入标准化

- ✅ [ADMIN-US-222 本机库按账号隔离：工作台库与团队库按身份命名并绑定](stories/collaboration/ADMIN-US-222-identity-bound-local-databases.md)
- ✅ [ADMIN-US-223 全局会话改用平台 Supabase 会话层](stories/collaboration/ADMIN-US-223-platform-supabase-session.md)
- ✅ [ADMIN-US-224 团队库接入标准 Supabase 适配器：身份核对、成员授权快照与按权限显隐](stories/collaboration/ADMIN-US-224-team-database-standard-grants.md)

### ADMIN-EPIC-006 显式同步与外壳同步工作台

- ✅ [ADMIN-US-225 三端全栈验收基座、角色预置账号与冲突基线用例](stories/collaboration/ADMIN-US-225-fullstack-acceptance-base-evidence-continuity.md)
- 🚧 [ADMIN-US-269 旧 AC 连续性对照表与证据入口校验](stories/collaboration/ADMIN-US-269-ac-continuity-table-evidence-check.md)
- ✅ [ADMIN-US-226 阶段 0 技术验证与平台缺口立项](stories/collaboration/ADMIN-US-226-tech-validation-platform-gap-stories.md)
- 🚧 [ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](stories/collaboration/ADMIN-US-227-sync-workbench-kernel-bindings-header.md)
- 🚧 [ADMIN-US-228 术语一次切换与协作用例迁移](stories/collaboration/ADMIN-US-228-terminology-switch-e2e-migration.md)
- 🚧 [ADMIN-US-229 顶栏显式推送](stories/collaboration/ADMIN-US-229-explicit-push.md)
- 🚧 [ADMIN-US-230 顶栏显式拉取：主干落地并立即可见](stories/collaboration/ADMIN-US-230-explicit-pull-visible.md)
- ⬜ [ADMIN-US-231 我的修改：未推送的记录、待拉取的版本与需要处理](stories/collaboration/ADMIN-US-231-sync-center.md)
- ⬜ [ADMIN-US-232 需要处理：分叉、结果不确定与会话过期](stories/collaboration/ADMIN-US-232-needs-attention-divergence-uncertain-session.md)
- 🚧 [ADMIN-US-233 权限变化的即时反馈](stories/collaboration/ADMIN-US-233-permission-change-feedback.md)
- 🚧 [ADMIN-US-234 只在此设备的内容：退出拦截、导出与移除](stories/collaboration/ADMIN-US-234-device-only-content-protection.md)
- 🚧 [ADMIN-US-235 合并之后的本机落地](stories/collaboration/ADMIN-US-235-after-merge-local-landing.md)
- 🚧 [ADMIN-US-236 本机副本自检与修复](stories/collaboration/ADMIN-US-236-local-copy-self-check-repair.md)

### ADMIN-EPIC-007 工作台与按角色显隐

- 🚧 [ADMIN-US-237 进入共享工作台、路由与上下文恢复](stories/collaboration/ADMIN-US-237-space-switcher-routes-restore.md)
- 🚧 [ADMIN-US-238 工作台的实体页](stories/collaboration/ADMIN-US-238-team-space-entity-pages.md)
- 👀 [ADMIN-US-239 首次载入、离线浏览与从本机数据导入](stories/collaboration/ADMIN-US-239-first-load-offline-import-local.md)
- 👀 [ADMIN-US-240 首次使用引导与空态](stories/collaboration/ADMIN-US-240-first-use-guidance-empty-states.md)
- 🚧 [ADMIN-US-241 角色预设与成员管理](stories/collaboration/ADMIN-US-241-role-presets-member-management.md)
- 🚧 [ADMIN-US-242 按角色显隐：菜单、路由、顶栏与页面入口同一口径](stories/collaboration/ADMIN-US-242-role-based-visibility.md)
- 🚧 [ADMIN-US-243 主干保护：三档与审批阶段配置](stories/collaboration/ADMIN-US-243-space-settings-protection-stages.md)
- 🚫 [ADMIN-US-244 自助创建团队空间](stories/collaboration/ADMIN-US-244-self-serve-team-space-lifecycle.md)（Blocked：D-25 不交付）
- 🚧 [ADMIN-US-245 邀请：按角色、落地卡片一键加入](stories/collaboration/ADMIN-US-245-role-based-invite-landing-card.md)
- 🚧 [ADMIN-US-246 实体接入工作台：声明、启动期校验与数据模式升级](stories/collaboration/ADMIN-US-246-entity-space-declaration-schema-rollout.md)
- ⬜ [ADMIN-US-247 工作台的搜索、概览与命令面板](stories/collaboration/ADMIN-US-247-team-space-search-dashboard.md)（价值待证）
- ⬜ [ADMIN-US-248 工作台规模、配额与保留](stories/collaboration/ADMIN-US-248-space-scale-quota-retention.md)
- 🚧 [ADMIN-US-259 审计日志](stories/collaboration/ADMIN-US-259-space-audit-log.md)
- 🚫 [ADMIN-US-271 空间改名、归档与恢复](stories/collaboration/ADMIN-US-271-space-rename-archive-restore.md)（Blocked：D-25 不交付）
- 🚧 [ADMIN-US-272 退出工作台与接任](stories/collaboration/ADMIN-US-272-leave-space-succession.md)

### ADMIN-EPIC-008 分支与工作树

- 🚧 [ADMIN-US-249 工作分支：保存即有分支与顶栏分支芯片](stories/collaboration/ADMIN-US-249-working-branch-and-branch-chip.md)
- 🚧 [ADMIN-US-250 本机一致性保护：多标签页、切换与拉取期间不写错分支、撤销边界](stories/collaboration/ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md)
- 👀 [ADMIN-US-251 升级后存量分支与变更请求照常可用](stories/collaboration/ADMIN-US-251-upgrade-existing-tasks-ledger-pending.md)
- 🚧 [ADMIN-US-252 离线开工](stories/collaboration/ADMIN-US-252-offline-start.md)
- 🚧 [ADMIN-US-253 分支管理：列表、改名、归档、恢复与删除](stories/collaboration/ADMIN-US-253-branch-management.md)
- ⬜ [ADMIN-US-254 团队分支：看见同事在改什么，并能移交](stories/collaboration/ADMIN-US-254-team-branches-transfer.md)
- 🚧 [ADMIN-US-255 看得懂的差异与冲突处理](stories/collaboration/ADMIN-US-255-readable-diff-conflict-resolution.md)
- 🚧 [ADMIN-US-256 更新分支：把主干新版本并进仅在此设备或未送审的分支](stories/collaboration/ADMIN-US-256-update-branch-local-or-unreviewed.md)
- ⬜ [ADMIN-US-257 接替已送审的分支并留痕](stories/collaboration/ADMIN-US-257-succeed-reviewed-branch-with-trace.md)
- 🚧 [ADMIN-US-258 版本历史、对比与恢复](stories/collaboration/ADMIN-US-258-version-history-compare-restore.md)
- 🚫 [ADMIN-US-260 工作树：为另一条分支开独立编辑位并集中管理](stories/collaboration/ADMIN-US-260-worktree-parallel-editing-management.md)（Blocked：ADMIN-US-226 V10 不通过，产品负责人已确认本轮不交付）
- 👀 [ADMIN-US-273 新建分支时带走已推送分支上的未推送修改](stories/collaboration/ADMIN-US-273-carry-pushed-branch-changes-to-new-branch.md)
- ⬜ [ADMIN-US-274 升级不丢本机工作：旧记录转换与待确认请求](stories/collaboration/ADMIN-US-274-upgrade-convert-local-ledger-pending.md)（价值待证，出现需要保留未推送修改的真实用户时解锁）

### ADMIN-EPIC-009 主干保护与审核精简

- 🚫 [ADMIN-US-261 直接推送到主干](stories/collaboration/ADMIN-US-261-direct-push-to-main.md)（Blocked：D-25 不交付，一键合并并入 ADMIN-US-262）
- 🚧 [ADMIN-US-262 一步送审与请求合并](stories/collaboration/ADMIN-US-262-one-step-submit-request-merge.md)
- 🚧 [ADMIN-US-263 审核一屏完成：合并条件清单、批准并合并与自动合并](stories/collaboration/ADMIN-US-263-single-screen-review-merge-checklist.md)
- ⬜ [ADMIN-US-264 主干无冲突前进时保留已有批准（空间开关）](stories/collaboration/ADMIN-US-264-keep-approvals-on-clean-advance.md)（价值待证）
- 🚧 [ADMIN-US-275 压缩合并：每次合并在主干上只留一个单父版本](stories/collaboration/ADMIN-US-275-squash-merge-single-parent-main.md)
- ⬜ [ADMIN-US-265 变更请求收件箱、通知与在线成员进入外壳](stories/collaboration/ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)

### ADMIN-EPIC-010 本机工作台库下线

- 🚫 [ADMIN-US-266 个人空间：每个账号自带、推送即上云](stories/collaboration/ADMIN-US-266-personal-space.md)（Blocked：D-25 不交付）
- ⬜ [ADMIN-US-267 本机工作台库下线](stories/collaboration/ADMIN-US-267-migrate-local-data-into-personal-space.md)（价值待证）
- ⬜ [ADMIN-US-268 工作台的备份恢复与云端对账](stories/collaboration/ADMIN-US-268-backup-restore-cloud-reconcile.md)（价值待证）
