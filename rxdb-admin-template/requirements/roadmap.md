# Admin 产品路线图

当前在本仓库孵化 Angular / React / Vue 三端模板，未来独立导出暂不进入实施批次。状态见 [status-overview](status-overview.md)，不在本页维护第二份状态。

## 当前状态：全部故事已交付（2026-11-29）

30 条 `ADMIN-*` 故事都已 `Done`。部署与真实邮件相关的验收按 [D-12](decisions.md#d-12验收环境用本地自托管-supabase) 在本地自托管 Supabase 预演栈上完成，示例实体替换按 [D-13](decisions.md#d-13示例实体替换用-planning-夹具验收) 用 planning 夹具验收。之后要做的不是故事的关闭条件：

- **上云**：真正部署到托管 Supabase 时，按[部署手册](../deploy/README.md)「上线前在真实环境要做的事」逐项复验（托管 SMTP 与发件域名、静态托管、监控告警、备份与 PITR 等），不重开已交付的故事。
- **协作服务端迁到平台**：仅经 PR 的可复用能力在平台 epic-017（US-321 / US-322 / US-239，价值待证），平台交付之前协作包保持现状（D-11 第 3 条）。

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
2. [ADMIN-US-217](stories/collaboration/ADMIN-US-217-production-deployment-operations.md) 迁移、发布、邮件、部署后三端协作验收与运维护栏：2026-11-29 在当前代码上从零复验，AC#1～#8 全部通过（证据 `deploy/evidence/local-preview-2026-11-29/`）。

## Supabase 接入标准化

方向见 [D-11](decisions.md#d-11supabase-接入走平台标准层)，评估、对照与本次合并的影响见 [Supabase 接入标准化计划](plans/supabase-standardization-tasks.md)，统一归属 [ADMIN-EPIC-005](epics/ADMIN-EPIC-005.md)。结论：会话、身份、按身份分库与授权快照走平台标准（`rxdb-adapter-supabase` 与 RxDB 核心），Admin 是这些能力的第一个三端业务验收；团队共享数据仍仅经 PR 合并，不改用日志同步与直写。

1. [ADMIN-US-222](stories/collaboration/ADMIN-US-222-identity-bound-local-databases.md) 本机库按账号隔离：已交付；旧的设备共用库按 owner 决定直接弃用。验收中发现恢复不核对身份绑定，由平台 US-040 修复（已交付）。
2. [ADMIN-US-223](stories/collaboration/ADMIN-US-223-platform-supabase-session.md) 全局会话改用平台会话层：已交付；协作 e2e 与三端 app e2e 的断言都没改。
3. [ADMIN-US-224](stories/collaboration/ADMIN-US-224-team-database-standard-grants.md) 团队库接入标准适配器、按权限显隐：已交付。团队库给 `access: { scope: 'team:<团队>:app:<应用>' }`，克隆实体取 `access: { scope: 'database' }`、增删改要 `edit` 并显式只存本地（US-039）；产品迁移只加授权函数 `rxdb_caller_grants()`（按成员表、与 `authorize()` 同口径，US-238 的最小安装）。验收中发现 US-238 的 `branchExists()` 挡住了本地建分支，已在平台修复；协作 e2e 改在只装产品迁移的一次性栈上跑（D-11 第 5 条）。

协作服务端迁到平台的仅经 PR 能力登记在平台 epic-017（US-321 / US-322 / US-239，价值待证），平台交付之前协作包保持现状。

## 模板扩展（已交付）

[ADMIN-US-101](stories/domain/ADMIN-US-101-replace-sample-domain.md) 示例实体替换：按 D-13 用 planning 夹具（项目 → 里程碑）接入三端，新业务的增删改、关联筛选、搜索与命令面板、Dashboard、刷新重开与备份恢复都通过，默认资产回归照旧通过；接入路径写在[产品 README](../README.md#接入一组新业务)。Dashboard 已验证非 CRUD 页面路径，自定义页面不再依赖另找实例。

[优化清单 T04 / T05](plans/nexus-template-optimization-tasks.md) 已完成本地验证：大日志量查询的预算与九组前后结果见 [性能记录](plans/dashboard-performance-verification.md)，首屏体积及仍存第三方告警见 [构建记录](plans/bundle-size-verification.md)。复验入口已区分旧基线与当前布局；更大规模预算或第三方告警消除需要另行确认范围。

## 长期目标

独立仓库启动模板、OAuth/企业 SSO、桌面宿主和跨产品通知见 [future-requirements](future-requirements.md)，需在协作首版闭环完成并具备具体使用场景后另行立项。
