# Admin 产品状态总览

故事 YAML `status` 是唯一真相源；本页只做派生索引。`Done` 在实现 PR 内按 AC 证据直接标；停在 `In Review` 的故事要么自己还有未 ✅ 的 AC，要么硬依赖尚未 `Done`。部署与真实邮件相关的验收按 [D-12](decisions.md#d-12验收环境用本地自托管-supabase) 在本地自托管 Supabase 上完成；上云时的复验由 ADMIN-US-270 承载，不是已交付故事的关闭条件。

## 状态汇总

| 状态           | 数量 |
| -------------- | ---: |
| ✅ Done        |   40 |
| 🚧 In Progress |    2 |
| 👀 In Review   |   31 |
| 📝 Backlog     |    3 |
| 🚫 Blocked     |    5 |
| **合计**       |   81 |

## 进行中（2 条）

- [ADMIN-US-228 术语一次切换与协作用例迁移](stories/collaboration/ADMIN-US-228-terminology-switch-e2e-migration.md)：步骤一已合入（术语表、停用词门禁、留存文案、种子与文档）；步骤二豁免清单已清空，历史分区接上主干版本格式化函数，用例与 testid 迁移清单及其校验已合入；停用词走查的英文一遍与 AC#5、AC#6 的浏览器用例按 D-30 在 React 上通过，撤权与锁定提示的走查、切换前已有的含旧词数据未做（✅ 7 / ⚠️ 1 / ⬜ 0）
- [ADMIN-US-250 本机一致性保护：多标签页、切换与拉取期间不写错分支、撤销边界](stories/collaboration/ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md)：锁、通道、遮罩、跟随与撤销边界已实现，双标签页浏览器用例三端通过；D-29 采纳评审：写到别的分支或主干镜像都是写入错误，保存只落在预期分支、不静默覆盖基线之后的修改，AC#8、AC#9 改为可控时序（含甲 → 乙 → 甲），AC#15 退回，新增 AC#16（同一记录的并发编辑与同字段冲突），都等平台根 US-333（写入前置条件）、US-547（表单冲突）与新的可控时序用例；不降级为单标签页编辑（✅ 14 / ⚠️ 2 / ⬜ 0）

## 待评审（31 条）

- [ADMIN-US-231 我的修改：未推送的记录、待拉取的版本与需要处理](stories/collaboration/ADMIN-US-231-sync-center.md)：十七条 AC 都已有证据，浏览器层按 D-30 在 React 上通过（运行 47708667607）：页面、侧栏入口与徽标、两个页签、页底推送、放弃修改、最近活动与分批载入（浏览器里经测试时限按比例复验，100 行一批由单测按原数验证）；停在待评审是因为硬依赖 ADMIN-US-229、ADMIN-US-230 尚未 Done（✅ 17 / ⚠️ 0 / ⬜ 0）
- [ADMIN-US-232 需要处理：分叉、结果不确定与会话过期](stories/collaboration/ADMIN-US-232-needs-attention-divergence-uncertain-session.md)：十五条 AC 都已有证据，浏览器层按 D-30 在 React 上通过（运行 47708667607）：补上多标签页下的另存与放弃并跟上、会话失效时各标签页回到登录页、发出前核对的三种情形与网络中断文案；修正另存落地被跟随的标签页挡住、会话失效被未保存输入的离开拦截挡住、核对连不上服务端误报结果未确认三处；停在待评审是因为硬依赖 ADMIN-US-229、ADMIN-US-230、ADMIN-US-231 尚未 Done（✅ 15 / ⚠️ 0 / ⬜ 0）
- [ADMIN-US-247 工作台的搜索、概览与命令面板](stories/collaboration/ADMIN-US-247-team-space-search-dashboard.md)：十条 AC 都已有证据：概览与搜索页（协作包原生 DOM，站点根落到概览）、工作台副本装搜索与安装失败后不带搜索重开、命令面板的数据记录来源；概览的待我审核读 ADMIN-US-265 的收件箱，点开进入变更请求页的「待我审核」分组（`/changes?group=review`），浏览器用例按 D-30 在 React 中英文项目通过（运行 47699880895）；停在待评审是因为硬依赖 ADMIN-US-231、242、250、256、265 尚未 Done（✅ 10 / ⚠️ 0 / ⬜ 0）
- [ADMIN-US-246 实体接入工作台：声明、启动期校验与数据模式升级](stories/collaboration/ADMIN-US-246-entity-space-declaration-schema-rollout.md)：十条 AC 都已有证据：注册清单派生与启动校验、清单门禁与指纹表、部署的演练与登记（不满足时报前 100 条与总数、退出非零、不写审计）、绕过界面登记被拒、两种比对方向的只读与刷新提示（借测试时限 app-schema-version 模拟换过一版应用），planning 接入；浏览器层按 D-30 在 React 中英文项目通过（运行 47692659198），部署流水线第 4 步的演练与登记在运行 47688155534 跑通；停在待评审是因为硬依赖 ADMIN-US-239、242、250 等尚未 Done（✅ 10 / ⚠️ 0 / ⬜ 0）
- [ADMIN-US-262 一步送审与请求合并](stories/collaboration/ADMIN-US-262-one-step-submit-request-merge.md)：十四条 AC 都已有证据：送审与同一事务重算、主动作与送审对话框、打开即重算与三类通知、一键合并到主干、按分支延续的拦截；AC#1 补上变更请求页上预览对应的分支版本、主干版本与生成者，AC#10 补上一并落地的他人版本逐条列出，浏览器层按 D-30 在 React 中英文项目通过（运行 47688127448、47692659198）；停在待评审是因为硬依赖 ADMIN-US-229、231、233、235 等尚未 Done（✅ 14 / ⚠️ 0 / ⬜ 0）
- [ADMIN-US-263 审核一屏完成：合并条件清单、批准并合并与自动合并](stories/collaboration/ADMIN-US-263-single-screen-review-merge-checklist.md)：九条 AC 都已有证据：一屏布局与合并条件清单、批准归入阶段、三类通知、批准并合并与通过后自动合并；AC#3 两个场景（没有合格审核者、多级审批凑不齐）的清单说明与出路在 React 中英文项目通过（运行 47660242053、47688127448），按 D-30 只在 React 上验收；停在待评审是因为硬依赖 ADMIN-US-233、235、254、262 等尚未 Done（✅ 9 / ⚠️ 0 / ⬜ 0）
- [ADMIN-US-258 版本历史、对比与恢复](stories/collaboration/ADMIN-US-258-version-history-compare-restore.md)：三步都已实现，十二条 AC 都已有证据：历史页的合并人、来源分支与记录数，两个版本的净差异对比，纯本机恢复，「我的修改」页的历史页签；AC#12 的无分叉与分叉两种情形各有浏览器用例，按 D-30 在 React 中英文项目通过（运行 47688127448）；停在待评审是因为硬依赖 ADMIN-US-230、231、235、250 等尚未 Done（✅ 12 / ⚠️ 0 / ⬜ 0）
- [ADMIN-US-252 离线开工](stories/collaboration/ADMIN-US-252-offline-start.md)：十条 AC 都已有证据：离线保存即有分支、离线新建与切换、以云端确认为准的恢复联网与联网提示、离线期间主干前进与失去编辑权、从未进入过的工作台，三端浏览器用例 `e2e/shell/offline-start.spec.ts` 通过；旧故事 ADMIN-US-206 AC#3 的接替注记与连续性对照表的证据入口已改到本故事的用例；停在待评审是因为硬依赖 ADMIN-US-229、230 尚未 Done（✅ 10 / ⚠️ 0 / ⬜ 0）
- [ADMIN-US-229 顶栏显式推送](stories/collaboration/ADMIN-US-229-explicit-push.md)：十条 AC 都已有证据，浏览器层按 D-30 在 React 上通过（GitHub Actions 运行 47691314725、47692360354）；超限分批由平台按上限一次拆成连续版本（根 US-324），不改写业务表、不需要遮罩；停在待评审是因为硬依赖 ADMIN-US-230、250 尚未 Done（✅ 10 / ⚠️ 0 / ⬜ 0）
- [ADMIN-US-230 顶栏显式拉取：主干落地并立即可见](stories/collaboration/ADMIN-US-230-explicit-pull-visible.md)：十二条 AC 都已有证据，浏览器层按 D-30 在 React 上通过（运行 47691314725）；补上本机拒绝导入时写明拉取已停止、修改仍可编辑与推送，落后说明写明可用「更新分支」与选「主干」；停在待评审是因为硬依赖 ADMIN-US-250 尚未 Done（✅ 12 / ⚠️ 0 / ⬜ 0）
- [ADMIN-US-235 合并之后的本机落地](stories/collaboration/ADMIN-US-235-after-merge-local-landing.md)：十条 AC 都已有证据，浏览器层按 D-30 在 React 上通过（运行 47691314725）；补上搬走时带上没被接受的版本、停在主干时放弃已合并分支的修改照样逐条列出；停在待评审是因为硬依赖 ADMIN-US-229、230、231、232、234 尚未 Done（✅ 10 / ⚠️ 0 / ⬜ 0）
- [ADMIN-US-259 审计日志](stories/collaboration/ADMIN-US-259-space-audit-log.md)：十条 AC 都已有证据，审计日志用例按 D-30 在 React 中英文项目通过；AC#2 收尾补上移交四种条目、设置配额的改前改后与接替条目的改指和逐处覆盖位置（运行 47678695751）；停在待评审是因为硬依赖 ADMIN-US-254、257 等尚未 Done（✅ 10 / ⚠️ 0 / ⬜ 0）
- [ADMIN-US-267 本机工作台库下线](stories/collaboration/ADMIN-US-267-migrate-local-data-into-personal-space.md)：三端应用的既有用例搬进全栈基座、模拟认证服务退役；`/local/…` 子树、账号菜单与「此设备上的数据」里的本机数据入口删去，旧地址落到工作台，外壳不再打开本机库、旧库原样保留；下线用例 `e2e/shell/local-decommission.spec.ts` 与搬来的用例按 D-30 在 React 中英文项目通过；停在待评审是因为硬依赖 ADMIN-US-234、242、246、250、268 尚未 Done（✅ 9 / ⚠️ 0 / ⬜ 0）
- [ADMIN-US-248 工作台规模、配额与保留](stories/collaboration/ADMIN-US-248-space-scale-quota-retention.md)：九条 AC 都已有证据：配额、份额与用量、「用量与配额」页与通知、推送确认条提示、主干位置序号与按序号增量下发（浏览器用例按 D-30 在 React 上通过）；目标规模复测（AC#1）在 GitHub Actions「Admin scale benchmark」运行 47688812552 上复测，门槛项全部在预算内：团队页改经读取函数之后响应体 39170 B（门槛 50 KB）、读取耗时不再随历史增长；起点落后 100 个版本的合并改为逐个版本读主键之后服务端 p95 168.7 ms（门槛 500 ms，之前 648.4 ms，见 workbench-scale-verification.md）；停在待评审是因为硬依赖 ADMIN-US-229、230、232、233、239、243 尚未 Done（✅ 9 / ⚠️ 0 / ⬜ 0）
- [ADMIN-US-253 分支管理：列表、改名、归档、恢复与删除](stories/collaboration/ADMIN-US-253-branch-management.md)：十八条 AC 都已有浏览器层证据（e2e/shell/branches.spec.ts 在 react 与 react-en 上通过，按 D-30 只在 React 上验收）；跑通时修正了用例并修了仅在此设备的分支改名、归档不通知其他标签页的缺陷；等硬依赖 ADMIN-US-229、230、232、235、242、256 Done（✅ 18 / ⚠️ 0 / ⬜ 0）
- [ADMIN-US-256 更新分支：把主干新版本并进仅在此设备或未送审的分支](stories/collaboration/ADMIN-US-256-update-branch-local-or-unreviewed.md)：九条 AC 都已有证据（浏览器层按 D-30 只在 React 上验收）：步骤三补上超限分批、D-29 的发出前核对之后再更新、分叉时入口停用与只用键盘走完；等硬依赖 ADMIN-US-230、232、235、242 Done（✅ 9 / ⚠️ 0 / ⬜ 0）
- [ADMIN-US-272 退出工作台与接任](stories/collaboration/ADMIN-US-272-leave-space-succession.md)：账号菜单里的「退出工作台」已合入，退出、跨标签页拦截、待确认请求的核对、接任、只剩一人、各角色入口、离线与响应丢失的用例 `e2e/shell/leave-workbench.spec.ts` 按 D-30 在 React 中英文项目通过；修掉成员退出后停着的变更请求页仍计入他此前批准的缺陷；停在待评审是因为硬依赖 ADMIN-US-233、234 尚未 Done（✅ 9 / ⚠️ 0 / ⬜ 0）
- [ADMIN-US-245 邀请：按角色、落地卡片一键加入](stories/collaboration/ADMIN-US-245-role-based-invite-landing-card.md)：邀请、落地卡片、拒绝、失效、错误账号、回执丢失、离线与安全负例的用例 `e2e/shell/invite.spec.ts` 按 D-30 在 React 中英文项目通过，AC#18 独立安全评审已收口；停在待评审是因为硬依赖 ADMIN-US-233、243 尚未 Done（✅ 20 / ⚠️ 0 / ⬜ 0）
- [ADMIN-US-243 主干保护：三档与审批阶段配置](stories/collaboration/ADMIN-US-243-space-settings-protection-stages.md)：三档与审批阶段的用例 `e2e/shell/protection.spec.ts` 按 D-30 在 React 上通过，AC#3 补了变更请求页批准与合并同时停用的原因，AC#12 在真实 PostgreSQL 上强制两个事务的提交先后；停在待评审是因为硬依赖 ADMIN-US-233、242 尚未 Done（✅ 14 / ⚠️ 0 / ⬜ 0）
- [ADMIN-US-233 权限变化的即时反馈](stories/collaboration/ADMIN-US-233-permission-change-feedback.md)：降权、恢复、移出、离线与实时中断、重新加入与绕过界面的用例 `e2e/shell/permission-change.spec.ts` 按 D-30 在 React 上全部通过；停在待评审是因为硬依赖 ADMIN-US-231、232、234、235 尚未 Done（✅ 11 / ⚠️ 0 / ⬜ 0）
- [ADMIN-US-273 新建分支时带走已推送分支上的未推送修改](stories/collaboration/ADMIN-US-273-carry-pushed-branch-changes-to-new-branch.md)：三端全栈用例通过（2026-12-04）；停在待评审是因为硬依赖 ADMIN-US-229、230、249 尚未 Done（✅ 7 / ⚠️ 0 / ⬜ 0）
- [ADMIN-US-239 首次载入、离线浏览与从本机数据导入](stories/collaboration/ADMIN-US-239-first-load-offline-import-local.md)：三步都已实现：首次载入的进度页、续传与存储写不下；离线浏览（预取懒加载路由、按应用版本分代的离线缓存与就绪标记、清单落盘、需要联网的说明）；D-28 移除「从本机数据导入…」，导入验收（AC#5～AC#8）改为三端共用的移除回归 `local-import-removed.spec.ts`；AC#9、AC#10 有单测与集成证据，其余三端用例已在全栈入口运行通过；停在待评审是因为有硬依赖尚未 Done（✅ 13 / ⚠️ 0 / ⬜ 0）
- [ADMIN-US-240 首次使用引导与空态](stories/collaboration/ADMIN-US-240-first-use-guidance-empty-states.md)：「还不是成员」页的说明、工作台实体页的空态（D-28 后没有导入入口）与首次保存、首次推送、首次拉取三条说明已实现，三端浏览器用例 `e2e/shell/first-use.spec.ts` 已运行通过；停在待评审是因为有硬依赖尚未 Done（✅ 8 / ⚠️ 0 / ⬜ 0）
- [ADMIN-US-251 升级后存量分支与变更请求照常可用](stories/collaboration/ADMIN-US-251-upgrade-existing-tasks-ledger-pending.md)：补上两处缺口（升级后首次载入切回原来激活的分支；找回的旧任务分支在云端我名下时记为已登记、名称取云端），内核与控制器两层单测与 README 升级说明已完成，三端浏览器用例 `e2e/shell/upgrade-existing.spec.ts` 已运行通过；停在待评审是因为硬依赖 ADMIN-US-229、249 尚未 Done（✅ 5 / ⚠️ 0 / ⬜ 0）
- [ADMIN-US-242 按角色显隐：菜单、路由、顶栏与页面入口同一口径](stories/collaboration/ADMIN-US-242-role-based-visibility.md)：九条 AC 都已有证据；AC#6 补上浏览器用例 `e2e/shell/space-access-declaration.spec.ts`（React 用例构建 `build-e2e` 带由用例打开的自定义页面与声明夹具，正式构建不含），按 D-30 在 React 中英文项目通过；停在待评审是因为硬依赖 ADMIN-US-229 尚未 Done（✅ 9 / ⚠️ 0 / ⬜ 0）
- [ADMIN-US-257 接替已送审的分支并留痕](stories/collaboration/ADMIN-US-257-succeed-reviewed-branch-with-trace.md)：九条 AC 都已有证据：审核中的分支经界面更新后变更请求跟到接替分支、停在页面上的审核者不刷新看到变化、对原合并预览的批准写明已过期，没有修改时写明需要撤回；甲乙丙三种比对、仅在此设备时更新再推送、分叉另存不改指、接替不放宽审核资格，英文改动区没有未翻译的文字；React 中英文浏览器用例在运行 47692858976 与 47696029717 通过（✅ 9 / ⚠️ 0 / ⬜ 0）
- [ADMIN-US-265 变更请求收件箱、通知与在线成员进入外壳](stories/collaboration/ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)：十条 AC 都已有证据；AC#1 最后一块遗留通知的行内「移交」「关闭」随 ADMIN-US-254 AC#16 交付，已处置的那一行标「已处理」，在运行 47692858976 通过（✅ 10 / ⚠️ 0 / ⬜ 0）
- [ADMIN-US-254 团队分支：看见同事在改什么，并能移交](stories/collaboration/ADMIN-US-254-team-branches-transfer.md)：十七条 AC 都已有证据：服务端三条移交命令与审核资格、团队分区与查看改动、移交对话框与通知、「我的分支」行上的移交自谁与未取回、原所有者设备上的已移交条目（两个标签页、在线与离线后联网）、移交的授权与作废、回应丢失后的重试、带着进行中变更请求移交之后的审核资格、成员被移出与自己退出之后的遗留（已处置的标「已处理」），React 中英文浏览器用例在运行 47692858976 通过；接收与上传的并发裁决在真实 PostgreSQL 上通过；工作树里的停用等被阻塞的 ADMIN-US-260（✅ 17 / ⚠️ 0 / ⬜ 0）
- [ADMIN-US-236 本机副本自检与修复](stories/collaboration/ADMIN-US-236-local-copy-self-check-repair.md)：检测、轻修复「搬到新分支」与重修复「重新载入本机副本」（导出、预检、移除并重新载入、放回、核对清单、中断续做、repairing 遮罩）都已实现，单测与真实团队库上的集成测试通过；React 浏览器用例已写、未运行（D-30 只在 React 上验收）；读不出的分支与写脏场景没有浏览器注入入口（✅ 11 / ⚠️ 0 / ⬜ 0）
- [ADMIN-US-234 只在此设备的内容：退出拦截、导出与移除](stories/collaboration/ADMIN-US-234-device-only-content-protection.md)：设备数据的导出与移除用例通过；退出拦截里先去推送的用例与 React 的持久存储申请次数、「我的修改」页详情字段数仍有失败；移除确认里「可先导出」已写明，D-29 后它是找回未推送修改的唯一出路（✅ 10 / ⚠️ 0 / ⬜ 0）
- [ADMIN-US-268 工作台的导出与云端重建](stories/collaboration/ADMIN-US-268-backup-restore-cloud-reconcile.md)：步骤一：备份页 /backup（说明、导出修改清单、云端重建的步骤）、侧栏「备份」、功能权限表一行与移除确认补写的那句话，只有单测；React 浏览器用例已写、未运行；人工补回、重建中断、请求记录与既有备份用例的去向未开工（✅ 9 / ⚠️ 0 / ⬜ 0）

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
- ✅ [ADMIN-US-269 旧 AC 连续性对照表与证据入口校验](stories/collaboration/ADMIN-US-269-ac-continuity-table-evidence-check.md)
- ✅ [ADMIN-US-226 阶段 0 技术验证与平台缺口立项](stories/collaboration/ADMIN-US-226-tech-validation-platform-gap-stories.md)
- ✅ [ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](stories/collaboration/ADMIN-US-227-sync-workbench-kernel-bindings-header.md)
- 🚧 [ADMIN-US-228 术语一次切换与协作用例迁移](stories/collaboration/ADMIN-US-228-terminology-switch-e2e-migration.md)
- 👀 [ADMIN-US-229 顶栏显式推送](stories/collaboration/ADMIN-US-229-explicit-push.md)
- 👀 [ADMIN-US-230 顶栏显式拉取：主干落地并立即可见](stories/collaboration/ADMIN-US-230-explicit-pull-visible.md)
- 👀 [ADMIN-US-231 我的修改：未推送的记录、待拉取的版本与需要处理](stories/collaboration/ADMIN-US-231-sync-center.md)
- 👀 [ADMIN-US-232 需要处理：分叉、结果不确定与会话过期](stories/collaboration/ADMIN-US-232-needs-attention-divergence-uncertain-session.md)
- 👀 [ADMIN-US-233 权限变化的即时反馈](stories/collaboration/ADMIN-US-233-permission-change-feedback.md)
- 👀 [ADMIN-US-234 只在此设备的内容：退出拦截、导出与移除](stories/collaboration/ADMIN-US-234-device-only-content-protection.md)
- 👀 [ADMIN-US-235 合并之后的本机落地](stories/collaboration/ADMIN-US-235-after-merge-local-landing.md)
- 👀 [ADMIN-US-236 本机副本自检与修复](stories/collaboration/ADMIN-US-236-local-copy-self-check-repair.md)

### ADMIN-EPIC-007 工作台与按角色显隐

- ✅ [ADMIN-US-237 进入共享工作台、路由与上下文恢复](stories/collaboration/ADMIN-US-237-space-switcher-routes-restore.md)
- ✅ [ADMIN-US-238 工作台的实体页](stories/collaboration/ADMIN-US-238-team-space-entity-pages.md)
- 👀 [ADMIN-US-239 首次载入、离线浏览与从本机数据导入](stories/collaboration/ADMIN-US-239-first-load-offline-import-local.md)
- 👀 [ADMIN-US-240 首次使用引导与空态](stories/collaboration/ADMIN-US-240-first-use-guidance-empty-states.md)
- ✅ [ADMIN-US-241 角色预设与成员管理](stories/collaboration/ADMIN-US-241-role-presets-member-management.md)
- 👀 [ADMIN-US-242 按角色显隐：菜单、路由、顶栏与页面入口同一口径](stories/collaboration/ADMIN-US-242-role-based-visibility.md)
- 👀 [ADMIN-US-243 主干保护：三档与审批阶段配置](stories/collaboration/ADMIN-US-243-space-settings-protection-stages.md)
- 🚫 [ADMIN-US-244 自助创建团队空间](stories/collaboration/ADMIN-US-244-self-serve-team-space-lifecycle.md)（Blocked：D-25 不交付）
- 👀 [ADMIN-US-245 邀请：按角色、落地卡片一键加入](stories/collaboration/ADMIN-US-245-role-based-invite-landing-card.md)
- 👀 [ADMIN-US-246 实体接入工作台：声明、启动期校验与数据模式升级](stories/collaboration/ADMIN-US-246-entity-space-declaration-schema-rollout.md)
- 👀 [ADMIN-US-247 工作台的搜索、概览与命令面板](stories/collaboration/ADMIN-US-247-team-space-search-dashboard.md)
- 👀 [ADMIN-US-248 工作台规模、配额与保留](stories/collaboration/ADMIN-US-248-space-scale-quota-retention.md)
- 👀 [ADMIN-US-259 审计日志](stories/collaboration/ADMIN-US-259-space-audit-log.md)
- 🚫 [ADMIN-US-271 空间改名、归档与恢复](stories/collaboration/ADMIN-US-271-space-rename-archive-restore.md)（Blocked：D-25 不交付）
- 👀 [ADMIN-US-272 退出工作台与接任](stories/collaboration/ADMIN-US-272-leave-space-succession.md)

### ADMIN-EPIC-008 分支与工作树

- ✅ [ADMIN-US-249 工作分支：保存即有分支与顶栏分支芯片](stories/collaboration/ADMIN-US-249-working-branch-and-branch-chip.md)
- 🚧 [ADMIN-US-250 本机一致性保护：多标签页、切换与拉取期间不写错分支、撤销边界](stories/collaboration/ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md)
- 👀 [ADMIN-US-251 升级后存量分支与变更请求照常可用](stories/collaboration/ADMIN-US-251-upgrade-existing-tasks-ledger-pending.md)
- 👀 [ADMIN-US-252 离线开工](stories/collaboration/ADMIN-US-252-offline-start.md)
- 👀 [ADMIN-US-253 分支管理：列表、改名、归档、恢复与删除](stories/collaboration/ADMIN-US-253-branch-management.md)
- 👀 [ADMIN-US-254 团队分支：看见同事在改什么，并能移交](stories/collaboration/ADMIN-US-254-team-branches-transfer.md)
- ✅ [ADMIN-US-255 看得懂的差异与冲突处理](stories/collaboration/ADMIN-US-255-readable-diff-conflict-resolution.md)
- 👀 [ADMIN-US-256 更新分支：把主干新版本并进仅在此设备或未送审的分支](stories/collaboration/ADMIN-US-256-update-branch-local-or-unreviewed.md)
- 👀 [ADMIN-US-257 接替已送审的分支并留痕](stories/collaboration/ADMIN-US-257-succeed-reviewed-branch-with-trace.md)
- 👀 [ADMIN-US-258 版本历史、对比与恢复](stories/collaboration/ADMIN-US-258-version-history-compare-restore.md)
- 🚫 [ADMIN-US-260 工作树：为另一条分支开独立编辑位并集中管理](stories/collaboration/ADMIN-US-260-worktree-parallel-editing-management.md)（Blocked：ADMIN-US-226 V10 不通过，产品负责人已确认本轮不交付）
- 👀 [ADMIN-US-273 新建分支时带走已推送分支上的未推送修改](stories/collaboration/ADMIN-US-273-carry-pushed-branch-changes-to-new-branch.md)
- ⬜ [ADMIN-US-274 升级不丢本机工作：旧记录转换与待确认请求](stories/collaboration/ADMIN-US-274-upgrade-convert-local-ledger-pending.md)（价值待证，出现需要保留未推送修改的真实用户时解锁）

### ADMIN-EPIC-009 主干保护与审核精简

- 🚫 [ADMIN-US-261 直接推送到主干](stories/collaboration/ADMIN-US-261-direct-push-to-main.md)（Blocked：D-25 不交付，一键合并并入 ADMIN-US-262）
- 👀 [ADMIN-US-262 一步送审与请求合并](stories/collaboration/ADMIN-US-262-one-step-submit-request-merge.md)
- 👀 [ADMIN-US-263 审核一屏完成：合并条件清单、批准并合并与自动合并](stories/collaboration/ADMIN-US-263-single-screen-review-merge-checklist.md)
- ⬜ [ADMIN-US-264 主干无冲突前进时保留已有批准（空间开关）](stories/collaboration/ADMIN-US-264-keep-approvals-on-clean-advance.md)（价值待证）
- ✅ [ADMIN-US-275 压缩合并：每次合并在主干上只留一个单父版本](stories/collaboration/ADMIN-US-275-squash-merge-single-parent-main.md)
- 👀 [ADMIN-US-265 变更请求收件箱、通知与在线成员进入外壳](stories/collaboration/ADMIN-US-265-review-inbox-notifications-presence-in-shell.md)

### ADMIN-EPIC-010 本机工作台库下线

- 🚫 [ADMIN-US-266 个人空间：每个账号自带、推送即上云](stories/collaboration/ADMIN-US-266-personal-space.md)（Blocked：D-25 不交付）
- 👀 [ADMIN-US-267 本机工作台库下线](stories/collaboration/ADMIN-US-267-migrate-local-data-into-personal-space.md)
- 👀 [ADMIN-US-268 工作台的导出与云端重建](stories/collaboration/ADMIN-US-268-backup-restore-cloud-reconcile.md)
