# Admin 产品路线图

当前在本仓库孵化 Angular / React / Vue 三端模板，未来独立导出暂不进入实施批次。状态见 [status-overview](status-overview.md)，不在本页维护第二份状态。

## 当前状态：首批 30 条已交付，下一批 50 条进行中（4 条按 D-25 不交付）

首批 30 条 `ADMIN-*` 故事都已 `Done`；下一批见[同步、空间与分支体验重做](#同步空间与分支体验重做)。部署与真实邮件相关的验收按 [D-12](decisions.md#d-12验收环境用本地自托管-supabase) 在本地自托管 Supabase 预演栈上完成，示例实体替换按 [D-13](decisions.md#d-13示例实体替换用-planning-夹具验收) 用 planning 夹具验收。之后要做的不是故事的关闭条件：

- **上云**：产品尚未部署到托管 Supabase。真正部署时按[部署手册](../deploy/README.md)「上线前在真实环境要做的事」逐项复验（托管 SMTP 与发件域名、静态托管、监控告警、备份与 PITR 等），由 [ADMIN-US-270](stories/collaboration/ADMIN-US-270-hosted-supabase-reverification.md) 承载（价值待证，决定上云时解锁），不重开已交付的故事。
- **协作服务端迁到平台**：仅经 PR 的可复用能力在平台 epic-017（US-321 / US-322 / US-239，价值待证），平台交付之前不迁移；协作包随下面这批故事演进（D-14 修订 D-11 第 3 条）。

## 同步、空间与分支体验重做

方向见 [D-14～D-24](decisions.md#d-14单一数据通道)（「先定的方向」八项已于 2026-11-30 按推荐确认），方案比较、信息架构、旧故事处置、平台缺口与待产品负责人确认的决策见[实施计划](plans/sync-workbench-redesign-tasks.md)，归属 [ADMIN-EPIC-006](epics/ADMIN-EPIC-006.md)～[ADMIN-EPIC-010](epics/ADMIN-EPIC-010.md)。全产品只走提交交换加服务端权威合并一条通道；向 dev-rxdb-supabase 对齐的是顶栏「拉取 ↓N / 推送 ↑N / 同步中心」的交互形态，不是数据通道。共用规则见[共享契约的下一版规则](collaboration-contract.md#下一版规则)。50 条故事（含 2026-12-01 新增的 ADMIN-US-275，其中 ADMIN-US-244、261、266、271 按 D-25 不交付）按下面的阶段顺序交付（进度见[状态总览](status-overview.md)）；同一阶段内的先后以[实施计划「分阶段交付」](plans/sync-workbench-redesign-tasks.md#分阶段交付)的依赖序为准，下列各阶段的排列不表示开工顺序。阶段 1～6 不依赖平台新能力，工作树按 D-22 的三项前置决定去留；阶段 0 的技术验证决定各故事按原设计交付、改做法还是改 Blocked，开工以验证为前提的故事在结论出来之前保持 Backlog（D-23）。2026-12-01 的 D-25、D-26 改了这一批的方向：取消空间、个人空间与直接推送，改为压缩合并，外壳减负。受影响故事的处置与新的实施顺序见[统一工作台改动清单](plans/unified-workbench-tasks.md)，下列阶段在故事改写之后再调整。

2026-12-03 确认按线上同步交付共享工作台。实体页减负与撤下本机数据导入排在阶段 1，在线人数进 Header 在阶段 6 评估。相关故事随交付更新。[D-28](decisions.md#d-28线上同步与实体页减负)

### 阶段 0：定案、验收基座与技术验证

- [ADMIN-US-225](stories/collaboration/ADMIN-US-225-fullstack-acceptance-base-evidence-continuity.md) 三端全栈验收基座、角色预置账号与冲突基线用例
- [ADMIN-US-269](stories/collaboration/ADMIN-US-269-ac-continuity-table-evidence-check.md) 旧 AC 连续性对照表与证据入口校验
- [ADMIN-US-226](stories/collaboration/ADMIN-US-226-tech-validation-platform-gap-stories.md) 阶段 0 技术验证与平台缺口立项

### 阶段 1：新模型最小闭环

- [ADMIN-US-227](stories/collaboration/ADMIN-US-227-sync-workbench-kernel-bindings-header.md) 同步工作台内核、三端同名绑定与顶栏同步组
- [ADMIN-US-228](stories/collaboration/ADMIN-US-228-terminology-switch-e2e-migration.md) 术语一次切换与协作用例迁移
- [ADMIN-US-237](stories/collaboration/ADMIN-US-237-space-switcher-routes-restore.md) 进入共享工作台、路由与上下文恢复
- [ADMIN-US-238](stories/collaboration/ADMIN-US-238-team-space-entity-pages.md) 工作台的实体页，移除旧「工作台」面板与本机数据导入
- [ADMIN-US-249](stories/collaboration/ADMIN-US-249-working-branch-and-branch-chip.md) 工作分支：保存即有分支与顶栏分支芯片
- [ADMIN-US-250](stories/collaboration/ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md) 本机一致性保护：多标签页、切换与拉取期间不写错分支、撤销边界
- [ADMIN-US-229](stories/collaboration/ADMIN-US-229-explicit-push.md) 顶栏显式推送
- [ADMIN-US-230](stories/collaboration/ADMIN-US-230-explicit-pull-visible.md) 顶栏显式拉取：主干落地并立即可见

ADMIN-US-238 同批验收三端的 `/entities/assets/Asset` 及同类实体页。移除旧「工作台」面板、两处导入入口及预览和批量写入。用仍有本机数据的账号验证工作台首次载入取服务端版本，覆盖列表读写、权限与未保存拦截，并跑通编辑、推送、合并、另一账号拉取可见的闭环。[改动清单](plans/unified-workbench-tasks.md#d-28-的影响面)

### 阶段 2：同步中心与出错路径

- [ADMIN-US-251](stories/collaboration/ADMIN-US-251-upgrade-existing-tasks-ledger-pending.md) 升级后存量分支与变更请求照常可用
- [ADMIN-US-273](stories/collaboration/ADMIN-US-273-carry-pushed-branch-changes-to-new-branch.md) 新建分支时带走已推送分支上的未推送修改
- [ADMIN-US-231](stories/collaboration/ADMIN-US-231-sync-center.md) 我的修改：未推送的记录、待拉取的版本与需要处理
- [ADMIN-US-232](stories/collaboration/ADMIN-US-232-needs-attention-divergence-uncertain-session.md) 需要处理：分叉、结果不确定与会话过期
- [ADMIN-US-234](stories/collaboration/ADMIN-US-234-device-only-content-protection.md) 只在此设备的内容：退出拦截、导出与移除
- [ADMIN-US-235](stories/collaboration/ADMIN-US-235-after-merge-local-landing.md) 合并之后的本机落地
- [ADMIN-US-236](stories/collaboration/ADMIN-US-236-local-copy-self-check-repair.md) 本机副本自检与修复
- [ADMIN-US-239](stories/collaboration/ADMIN-US-239-first-load-offline-import-local.md) 首次载入、重试与离线浏览，按 D-28 收敛验收
- [ADMIN-US-252](stories/collaboration/ADMIN-US-252-offline-start.md) 离线开工

阶段 2 之后设一个试用验证点：请真实用户试用阶段 0～2 的成果，按反馈确认阶段 3～8 的范围与顺序。ADMIN-US-264 标价值待证，解锁条件写在故事里，出现信号之前不排期；ADMIN-US-247、ADMIN-US-267、ADMIN-US-268 随 D-25 成为本机工作台库下线的前提，不再标价值待证，ADMIN-US-266 不交付。[ADMIN-US-274](stories/collaboration/ADMIN-US-274-upgrade-convert-local-ledger-pending.md)（升级不丢本机工作：旧记录转换与待确认请求）同样价值待证，出现需要保留未推送修改的真实用户时解锁，不属于任何阶段。

### 阶段 3：不同账号不同功能与团队自助

- [ADMIN-US-241](stories/collaboration/ADMIN-US-241-role-presets-member-management.md) 角色预设与成员管理
- [ADMIN-US-242](stories/collaboration/ADMIN-US-242-role-based-visibility.md) 按角色显隐：菜单、路由、顶栏与页面入口同一口径
- [ADMIN-US-233](stories/collaboration/ADMIN-US-233-permission-change-feedback.md) 权限变化的即时反馈
- [ADMIN-US-243](stories/collaboration/ADMIN-US-243-space-settings-protection-stages.md) 主干保护：三档与审批阶段配置
- [ADMIN-US-244](stories/collaboration/ADMIN-US-244-self-serve-team-space-lifecycle.md) 自助创建团队空间（D-25 不交付，Blocked）
- [ADMIN-US-271](stories/collaboration/ADMIN-US-271-space-rename-archive-restore.md) 空间改名、归档与恢复（D-25 不交付，Blocked）
- [ADMIN-US-272](stories/collaboration/ADMIN-US-272-leave-space-succession.md) 退出工作台与接任
- [ADMIN-US-245](stories/collaboration/ADMIN-US-245-role-based-invite-landing-card.md) 邀请：按角色、落地卡片一键加入
- [ADMIN-US-240](stories/collaboration/ADMIN-US-240-first-use-guidance-empty-states.md) 首次使用引导与空态

### 阶段 4：冲突看得懂、分支可更新

ADMIN-US-261 随 D-25 不交付（Blocked），无需审核档的一键「合并到主干」并入 ADMIN-US-262。

- [ADMIN-US-255](stories/collaboration/ADMIN-US-255-readable-diff-conflict-resolution.md) 看得懂的差异与冲突处理
- [ADMIN-US-256](stories/collaboration/ADMIN-US-256-update-branch-local-or-unreviewed.md) 更新分支：把主干新版本并进仅在此设备或未送审的分支
- [ADMIN-US-248](stories/collaboration/ADMIN-US-248-space-scale-quota-retention.md) 工作台规模、配额与保留
- [ADMIN-US-261](stories/collaboration/ADMIN-US-261-direct-push-to-main.md) 直接推送到主干（D-25 不交付，Blocked）

### 阶段 5：分支与工作树一等公民

ADMIN-US-260 按 D-22 的三项前置（ADMIN-US-226 的 V10）决定去留，结论为本轮不交付时标 Blocked，其余分支管理照常交付。

- [ADMIN-US-253](stories/collaboration/ADMIN-US-253-branch-management.md) 分支管理：列表、改名、归档、恢复与删除
- [ADMIN-US-254](stories/collaboration/ADMIN-US-254-team-branches-transfer.md) 团队分支：看见同事在改什么，并能移交
- [ADMIN-US-257](stories/collaboration/ADMIN-US-257-succeed-reviewed-branch-with-trace.md) 接替已送审的分支并留痕
- [ADMIN-US-258](stories/collaboration/ADMIN-US-258-version-history-compare-restore.md) 版本历史、对比与恢复
- [ADMIN-US-259](stories/collaboration/ADMIN-US-259-space-audit-log.md) 审计日志
- [ADMIN-US-260](stories/collaboration/ADMIN-US-260-worktree-parallel-editing-management.md) 工作树：为另一条分支开独立编辑位并集中管理

### 阶段 6：审核精简

- [ADMIN-US-262](stories/collaboration/ADMIN-US-262-one-step-submit-request-merge.md) 一步送审与请求合并
- [ADMIN-US-263](stories/collaboration/ADMIN-US-263-single-screen-review-merge-checklist.md) 审核一屏完成：合并条件清单、批准并合并与自动合并
- [ADMIN-US-265](stories/collaboration/ADMIN-US-265-review-inbox-notifications-presence-in-shell.md) 变更请求收件箱与通知进入外壳，评估把「N 人在线」放到 Header
- [ADMIN-US-264](stories/collaboration/ADMIN-US-264-keep-approvals-on-clean-advance.md) 主干无冲突前进时保留已有批准（空间开关）
- [ADMIN-US-275](stories/collaboration/ADMIN-US-275-squash-merge-single-parent-main.md) 压缩合并：每次合并在主干上只留一个单父版本（开工前先核实服务端现状）

### 阶段 7：空间增强

ADMIN-US-247 以 ADMIN-US-226 的 V8 通过为开工前提，不通过时改 Blocked，团队空间侧栏不出现概览与搜索。

- [ADMIN-US-246](stories/collaboration/ADMIN-US-246-entity-space-declaration-schema-rollout.md) 实体接入工作台：声明、启动期校验与数据模式升级
- [ADMIN-US-247](stories/collaboration/ADMIN-US-247-team-space-search-dashboard.md) 工作台的搜索、概览与命令面板

### 阶段 8：本机工作台库下线

ADMIN-US-267 在 ADMIN-US-246、ADMIN-US-247 交付与 ADMIN-US-268 收窄后的两项（未推送修改的可读导出、从云端重建）交付后下线本机工作台库，下线后三端应用用例改跑全栈基座。旧本机数据依 D-25 留在原处，不做过渡窗口与旧备份的处置。ADMIN-US-266 随 D-25 不交付。D-29 已定工作台副本不提供从备份文件恢复：ADMIN-US-268 收窄为导出与云端重建，未推送的修改只能凭导出的清单人工补回，V9 不再是它的前提。

- [ADMIN-US-266](stories/collaboration/ADMIN-US-266-personal-space.md) 个人空间：每个账号自带、推送即上云（D-25 不交付，Blocked）
- [ADMIN-US-267](stories/collaboration/ADMIN-US-267-migrate-local-data-into-personal-space.md) 本机工作台库下线
- [ADMIN-US-268](stories/collaboration/ADMIN-US-268-backup-restore-cloud-reconcile.md) 工作台的导出与云端重建

## 协作首版（已交付）

以下故事按 [协作首版共享契约](collaboration-contract.md) 定义产品行为、并发、权限和验收条件，实现在 `packages/collaboration`。AC 在本地隔离栈与本地自托管 Supabase 预演栈上通过，ADMIN-US-201 的 #2 / #3（验证码投递与自然到期）按 D-12 在预演栈上验收，ADMIN-US-202～216 随它一起关闭。现有插件不替代应用闭环证据。

### 第一阶段：身份、团队与任务草稿

- [ADMIN-US-201](stories/collaboration/ADMIN-US-201-supabase-email-otp-session.md) Supabase 邮箱验证码登录与会话恢复
- [ADMIN-US-202](stories/collaboration/ADMIN-US-202-team-membership-workspace.md) 团队邀请、成员与工作区选择
- [ADMIN-US-203](stories/collaboration/ADMIN-US-203-permission-server-isolation.md) 团队操作权限与服务端隔离
- [ADMIN-US-204](stories/collaboration/ADMIN-US-204-local-context-explicit-import.md) 本地数据上下文隔离与显式导入
- [ADMIN-US-205](stories/collaboration/ADMIN-US-205-task-draft-continuous-editing.md) 任务草稿与连续编辑
- [ADMIN-US-206](stories/collaboration/ADMIN-US-206-draft-sync-offline-recovery.md) 草稿云同步、跨设备续作与离线恢复

### 第二阶段：数据 PR、审核与合并

- [ADMIN-US-207](stories/collaboration/ADMIN-US-207-data-pr-lifecycle.md) 数据变更 PR 创建与生命周期
- [ADMIN-US-208](stories/collaboration/ADMIN-US-208-data-pr-discussion-comments.md) 数据 PR 讨论、评论与变更定位
- [ADMIN-US-210](stories/collaboration/ADMIN-US-210-diff-checks.md) 数据差异展示与合并前检查
- [ADMIN-US-211](stories/collaboration/ADMIN-US-211-three-way-conflict-preview.md) 三方冲突检测与最终候选生成
- [ADMIN-US-209](stories/collaboration/ADMIN-US-209-review-approval.md) 候选审核、批准与要求修改聚合
- [ADMIN-US-212](stories/collaboration/ADMIN-US-212-authorized-atomic-merge.md) 有权限合并与原子提交
- [ADMIN-US-213](stories/collaboration/ADMIN-US-213-history-audit-restore.md) 提交历史、合并审计与版本恢复草稿

### 后续增强

- [ADMIN-US-214](stories/collaboration/ADMIN-US-214-comment-notifications.md) 评论通知与增强讨论协作
- [ADMIN-US-215](stories/collaboration/ADMIN-US-215-presence.md) 在线成员与当前查看状态
- [ADMIN-US-216](stories/collaboration/ADMIN-US-216-multi-level-approval.md) 多级审批与可配置合并规则

## 协作后端收敛与上线

方向见 [D-09](decisions.md#d-09协作后端收敛方向)，切片、平台缺口与预算见 [协作后端收敛实施计划](plans/collaboration-convergence-tasks.md)，统一归属 [ADMIN-EPIC-004](epics/ADMIN-EPIC-004.md)。差量提交、Supabase 原生读取与实时、团队任务草稿落在工作树（ADMIN-US-218 / 219 / 221）已交付，平台前置 US-319、US-320 同样已交付。另外两条按 D-12 在本地自托管 Supabase 预演栈上验收、已交付：

1. [ADMIN-US-220](stories/collaboration/ADMIN-US-220-supabase-only-deployment.md) 命令入口改为 Edge Function，只部署 Supabase：从零建起的预演栈上执行迁移、部署函数、初始化之后，三端协作 e2e 经部署地址全部通过。
2. [ADMIN-US-217](stories/collaboration/ADMIN-US-217-production-deployment-operations.md) 迁移、发布、邮件、部署后三端协作验收与运维护栏：以发布 `r20261129-062347-de83d51` 的代码从零复验，AC#1～#8 全部通过（证据 `deploy/evidence/local-preview-2026-11-29/`）。

上线到托管 Supabase 时的复验由 [ADMIN-US-270](stories/collaboration/ADMIN-US-270-hosted-supabase-reverification.md) 承载：价值待证，决定上云时解锁，不是上面两条的关闭条件。

## Supabase 接入标准化

方向见 [D-11](decisions.md#d-11supabase-接入走平台标准层)，评估、对照与本次合并的影响见 [Supabase 接入标准化计划](plans/supabase-standardization-tasks.md)，统一归属 [ADMIN-EPIC-005](epics/ADMIN-EPIC-005.md)。结论：会话、身份、按身份分库与授权快照走平台标准（`rxdb-adapter-supabase` 与 RxDB 核心），Admin 是这些能力的第一个三端业务验收；团队共享数据仍仅经 PR 合并，不改用日志同步与直写。

1. [ADMIN-US-222](stories/collaboration/ADMIN-US-222-identity-bound-local-databases.md) 本机库按账号隔离：已交付；旧的设备共用库按 owner 决定直接弃用，备份按账号恢复依赖平台 US-040。
2. [ADMIN-US-223](stories/collaboration/ADMIN-US-223-platform-supabase-session.md) 全局会话改用平台会话层：已交付；D-10 与契约 C01 的行为不变。
3. [ADMIN-US-224](stories/collaboration/ADMIN-US-224-team-database-standard-grants.md) 团队库接入标准适配器、按权限显隐：已交付。团队库给 `access: { scope: 'team:<团队>:app:<应用>' }`，克隆实体取 `access: { scope: 'database' }`、增删改要 `edit` 并显式只存本地（US-039）；产品迁移只加授权函数 `rxdb_caller_grants()`（按成员表、与 `authorize()` 同口径，US-238 的最小安装）；协作 e2e 跑在只装产品迁移的一次性栈上（D-11 第 5 条）。

协作服务端迁到平台的仅经 PR 能力登记在平台 epic-017（US-321 / US-322 / US-239，价值待证）；平台交付之前协作包按 D-14 的蓝图演进，迁移成本的增长由根 epic-017 登记。

## 模板扩展（已交付）

[ADMIN-US-101](stories/domain/ADMIN-US-101-replace-sample-domain.md) 示例实体替换：按 D-13 用 planning 夹具（项目 → 里程碑）接入三端，新业务的增删改、关联筛选、搜索与命令面板、Dashboard、刷新重开与备份恢复都通过，默认资产回归照旧通过；接入路径写在[产品 README](../README.md#接入一组新业务)。Dashboard 已验证非 CRUD 页面路径，自定义页面不再依赖另找实例。

[优化清单 T04 / T05](plans/nexus-template-optimization-tasks.md) 已完成本地验证：大日志量查询的预算与九组前后结果见 [性能记录](plans/dashboard-performance-verification.md)，首屏体积及仍存第三方告警见 [构建记录](plans/bundle-size-verification.md)。复验入口已区分旧基线与当前布局；更大规模预算或第三方告警消除需要另行确认范围。

## 长期目标

独立仓库启动模板、OAuth/企业 SSO、桌面宿主和跨产品通知见 [future-requirements](future-requirements.md)，具备具体使用场景后另行立项。
