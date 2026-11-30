---
id: ADMIN-US-261
title: 直接推送到主干
status: Backlog
priority: High
epic: ADMIN-EPIC-009
created: 2026-11-29
updated: 2026-11-29
tags: [admin, sync, push, merge, policy, direct-push, collaboration]
dependsOn: [ADMIN-US-243, ADMIN-US-229, ADMIN-US-230, ADMIN-US-256, ADMIN-US-248, ADMIN-US-212, ADMIN-US-235]
capabilities: [rxdb:US-306, rxdb:US-319]
---

# 用户故事：直接推送到主干

## 作为/我想要/以便

**作为** 直接推送空间里有合并权的成员（管理员、合并者）
**我想要** 在主干上直接修改，点一次推送就让修改进入主干，同事拉取就能看到
**以便** 小团队不必为每次修改走建分支、送审、合并的流程

## 背景

- 交付阶段：阶段 4，顺序与出口见[计划](../../plans/sync-workbench-redesign-tasks.md#分阶段交付)；归属 [ADMIN-EPIC-009](../../epics/ADMIN-EPIC-009.md)。开工有三项前提：[ADMIN-US-226](ADMIN-US-226-tech-validation-platform-gap-stories.md) 的 V5（本机重放与服务端合并预览逐字一致）、V6（复合命令放得进 Edge Function），以及 [ADMIN-US-248](ADMIN-US-248-space-scale-quota-retention.md) 第一步的规模复测。任一项不达标，本故事按契约 C10 不进入本轮，[ADMIN-US-266](ADMIN-US-266-personal-space.md) 同此。
- 承接的旧验收：ADMIN-US-212 AC#4（免审批合并的入口形态）。旧故事保持 Done 留档，本故事交付时在对应旧 AC 旁注明接替关系。该 AC 的服务端语义不变：零个审批阶段只免去批准人数，冲突、检查、退回修改与必须处理的讨论照旧拦截，审计记下策略修订号与合并人；变的是入口，由「对一条变更请求点合并」改为「推送」。
- 现状（服务端）：零个审批阶段今天只让合并不要求批准（协作包 `rxdb-admin-template/packages/collaboration/src/` 下的 `server/governance.ts`：`mergeGuards()` 里各阶段进度对空阶段恒为满足，本节其余路径同此前缀）。修改进入主干仍要依次发六条命令：`task`、`upload`、`pr`、`pr_state`、`candidate`、`merge`，各是一个事务；`merge` 要求变更请求先处于待审核，并把三方合并重算一遍、与预览存下的变更逐字比对。
- 现状（界面）：同一名有合并权的成员要点「新建任务」「同步」「创建 PR…」「请求审核」「生成合并候选并检查」「合并到共享数据」六处（`client/workspace-view.ts`、`client/task-view.ts`、`client/pr-view.ts`）。合并成功后本机数据不变，要等下一个任务打开时才拉到新主干（由 [ADMIN-US-235](ADMIN-US-235-after-merge-local-landing.md) 改为合并后立即落地）。
- 规则来源：计划「待产品负责人确认的决策」第 2 项的推荐做法是推送永远推我所在的位置，直接推送空间里有合并权的人推送即进入主干。细则见[共享契约的下一版规则](../../collaboration-contract.md#下一版规则)：C10（直接推送的六个条件、单次上限、「已上传、尚未进入主干」）、C06 的补充（直接推送也是服务端合并命令，客户端仍无直写）、C07（↑N 在主干位置的口径、显式边界的唯一例外）、C09（保存时不得名、隐式分支与隐式变更请求默认不列出）；方向见[决策](../../decisions.md#d-14单一数据通道) D-15、D-16、D-19。
- Edge 限额是每个请求 CPU 硬限 2 秒、内存 256 MB。一万条记录、1000 个版本的空间里，改动一万条时上传、生成预览、合并三个请求分别用 318、572、1068 毫秒 CPU（[协作包运行说明](../../../packages/collaboration/README.md)「资源余量」，即 [ADMIN-US-220](ADMIN-US-220-supabase-only-deployment.md) AC#3 的交换格式复测）。三步并进一个请求后的余量没有实测，单次上限因此是待验证的数字，默认 5000 条记录。

## 范围边界

### In Scope

- 主干位置：直接推送空间里同时有编辑权与合并权的成员保存修改时不得到分支，芯片与上下文条写明有几项尚未进入主干、推送后去哪
- 推送即进入主干：一次确认、一个请求、一个服务端事务；成功后本机主干快进，结果提示逐条列出一并落地的他人版本
- 整笔拒绝且云端零残留：与主干有同字段冲突、检查不通过、空间不是直接推送、触发者没有合并权、超过单次上限或配额；本机修改原样保留，每种拒绝有出路
- 单次上限（默认 5000 条记录）与超限后的分批推送；「已上传、尚未进入主干」作为可见状态，可重试
- 命名分支的「合并到主干」：顶栏主动作，一步把自己已推送的分支并进主干
- 重复请求与结果不确定：不产生第二个主干版本，未确认成功前不显示成功、不快进
- 直接推送产生的隐式分支与隐式变更请求不进默认列表；历史与审计各有一条完整记录
- 主干保护或角色变化后位置随之切换：不再满足条件时修改留在一条仅在此设备的分支上
- 没有合并权的成员在直接推送空间里照常推送到自己的分支

### Out of Scope

- 客户端直写主干：不做（C06），直接推送仍是服务端合并命令
- 没有合并权的成员一步「请求合并」（[ADMIN-US-262](ADMIN-US-262-one-step-submit-request-merge.md)）；本故事交付时他们沿用现有的变更请求入口
- 把其他成员的分支一步并进主干：不提供，经变更请求由有合并权的成员合并（现有的变更请求页，阶段 6 起为 [ADMIN-US-263](ADMIN-US-263-single-screen-review-merge-checklist.md)）
- 同字段冲突的逐项选择界面（[ADMIN-US-255](ADMIN-US-255-readable-diff-conflict-resolution.md)）与更新分支（[ADMIN-US-256](ADMIN-US-256-update-branch-local-or-unreviewed.md)）；本故事只把被拒的推送引到这条出路
- 三档主干保护的设置（[ADMIN-US-243](ADMIN-US-243-space-settings-protection-stages.md)）与新建空间的默认档（[ADMIN-US-244](ADMIN-US-244-self-serve-team-space-lifecycle.md)）
- 空间配额、位置序号与隐式记录的归档（[ADMIN-US-248](ADMIN-US-248-space-scale-quota-retention.md)）；本故事只写入隐式标记，并在复合命令里调用它的配额判定
- 合并之后本机落地的机制本身（[ADMIN-US-235](ADMIN-US-235-after-merge-local-landing.md)）；结果不确定的确认与重试（[ADMIN-US-232](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)）
- 历史与审计的可读呈现（[ADMIN-US-258](ADMIN-US-258-version-history-compare-restore.md)、[ADMIN-US-259](ADMIN-US-259-space-audit-log.md)）；团队分支列表（[ADMIN-US-254](ADMIN-US-254-team-branches-transfer.md)）
- 个人空间固定为直接推送（[ADMIN-US-266](ADMIN-US-266-personal-space.md)）
- 推送前强制先拉取、勾选部分修改推送：不做

### 前置的平台能力

- 已有并直接使用：`workingTree.commit()`、`exportCommits()`（[US-306](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)、[US-319](../../../../requirements/stories/collaboration/US-319-remote-commit-import.md)）。成功后的主干快进走 ADMIN-US-235 的落地，底层是 `importCommits()`；本机已有的同一个版本按标识与指纹跳过，不重复写入（仓库根的 `packages/rxdb-plugin-working-tree/src/working-tree/import-command.ts`）。
- 缺口「导入提交到非激活分支或分支级写保护」：落地要临时切到主干镜像，沿用 ADMIN-US-230、ADMIN-US-250 的跨标签页锁与遮罩，不另做替代。
- 缺口「选择性提交或超限拆分」：超限分批沿用 ADMIN-US-229 的做法（导出、放弃、按批重放）。
- 需在 ADMIN-US-226 验证：V5、V6，见技术笔记。

## 验收标准

| #   | 前置条件                                                                                                                                              | 操作                                                                                                                                                                                            | 预期结果                                                                                                                                                                                                                                                                                                                                                                                                     | 状态 |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- |
| 1   | 直接推送空间；我是合并者（有编辑权与合并权），在线，本机没有修改                                                                                      | 新增并保存 1 条记录；展开分支芯片的下拉；断网后再保存 1 条，随后恢复联网                                                                                                                        | 保存时不要求起名；芯片显示「主干 · 1 项尚未进入主干」，上下文条写明修改保存在此设备、推送后直接进入主干、本空间成员拉取后可见；下拉里我的分支没有新增条目；↑1。断网后保存照常，芯片变为 2 项，推送入口停用并写明离线；恢复联网后不自动推送，主干与其他成员的 ↓N 都不变                                                                                                                                       | ⬜   |
| 2   | 同上；有 3 项尚未进入主干，分属 2 个实体；主干另有 2 个他人版本我没拉取（↓2），与我的修改没有同字段冲突；另一账号在线                                 | 点「推送 ↑3」，查看确认条后确认                                                                                                                                                                 | 确认条按实体列出 3 条记录，写明推送后直接进入主干，并写明会有 2 个主干新版本一并落到此设备。确认后一次完成：提示「3 项已进入主干」，逐条列出一并落地的 2 个版本的说明、作者与时间；实体页显示合并后的数据；芯片回到「主干」、不带数字，↑0、↓0，轮次号加一。云端主干多出 1 个版本，作者是我、说明是确认条里的说明；另一账号的 ↓N 加 1，拉取后看到这 3 项                                                      | ⬜   |
| 3   | 我改了记录甲的一个字段，主干上他人已把同一字段改成另一个值，我还没拉取；我另有 2 项无冲突的修改                                                       | 点推送并确认；按提示拉取并逐项选择后再点推送                                                                                                                                                    | 第一次整笔被拒：3 项都没有进入主干；云端没有新增的分支、版本与变更请求；另一账号的 ↓N 不变。提示用记录显示名与字段标签写明冲突在哪，给出拉取并处理冲突的入口；本机 3 项修改都在，↑3。处理后再推送成功：主干上该字段是我选定的值，另 2 项也已进入主干                                                                                                                                                         | ⬜   |
| 4   | 我的修改并进主干后会违反数据检查：新增记录的唯一字段与主干上他人新增的记录相同；或引用了主干上已被删除的记录                                          | 点推送并确认；改正后再推送                                                                                                                                                                      | 整笔不进入主干，云端零残留；提示逐条列出不通过的检查：记录显示名、字段标签与原因，点击定位到该记录；本机修改保留，↑N 不变。改正后推送成功                                                                                                                                                                                                                                                                    | ⬜   |
| 5   | 尚未进入主干的修改超过单次上限（默认 5000 条记录，用例可注入较小的上限）；另一账号在线                                                                | 点推送；选择分批推送并确认；在全部上传完成、进入主干之前断网，联网后点重试。另绕过界面直接发送一条超限的直接推送命令                                                                            | 确认条写明超过上限、不能一次进入主干，给出分批推送并写明全部上传后才进入主干、期间其他成员看不到；此时取消则零变化。上传期间与断网后芯片显示「主干 · n 项已上传、尚未进入主干」，这些记录仍计入 ↑N，同步中心逐行标明；另一账号的 ↓N 不变，也拉取不到这些修改；已上传的批次不重复上传。重试后进入主干，主干只多出 1 个版本，落地同第 2 条。直接发送的超限命令被服务端拒绝，云端没有新增的分支、版本与变更请求 | ⬜   |
| 6   | 直接推送空间；编辑者（没有合并权）与审核者各有一个有效会话；另有一条其他成员已推送的分支；合并者有 2 项尚未进入主干                                   | 编辑者保存 1 条并推送；编辑者与审核者绕过界面直接发送直接推送命令；合并者绕过界面对其他成员的那条分支发送合并到主干的命令；合并者打开推送确认条之后，管理员把空间改为需要审核，合并者随后点确认 | 编辑者保存后得到一条分支，芯片显示分支名与「仅在此设备」；推送只到自己的分支，主干不变，可沿用现有入口创建变更请求。三次直接调用都被服务端拒绝，主干、分支与变更请求都没有变化。最后一种情形：2 项都没有进入主干，云端零残留，提示写明空间已改为需要审核；芯片改为一条仅在此设备的分支，2 项修改都在；再次推送只到分支                                                                                       | ⬜   |
| 7   | 合并者在主干位置有 2 项修改；同一账号另开着一个标签页                                                                                                 | 推送时连点两次确认，并在另一个标签页同时点推送；成功后查看历史、审计、分支下拉与变更请求列表。另做一次：让推送的回执丢失，再到「需要处理」里确认结果                                            | 主干只多出 1 个版本；另一个标签页显示推送进行中、不重复发起，结束后数据与计数和本页相同。历史里这个主干版本的说明是确认条里的说明、合并人是我；审计有 1 条记录，含操作者、策略修订号与新的主干版本；分支下拉与变更请求列表里没有这次推送产生的分支与变更请求。回执丢失时不显示成功、本机不快进，这 2 项仍计入 ↑N；确认结果后按第 2 条落地，主干仍只有这 1 个版本                                             | ⬜   |
| 8   | 直接推送空间；我是合并者，有一条已推送的命名分支「调价」，没有未推送修改，也没有进行中的变更请求；主干在它的起点之后多了 1 个他人版本，没有同字段冲突 | 在该分支上再保存 1 项并推送，查看主干与顶栏主动作；点「合并到主干」并确认。另做两次：分支上还有未推送修改时查看主动作；与主干有同字段冲突时点合并                                               | 在命名分支上推送只到该分支，主干不变，主动作为「合并到主干」。确认框列出将进入主干的记录；确认后进入主干，一并落地那 1 个他人版本并逐条列出，芯片回到「主干」，「调价」状态为已合并、只读；另一账号的 ↓N 加 1。有未推送修改时主动作保留、停用并写明先推送。有冲突时整笔被拒，分支与主干都不变，提示写明冲突在哪并指向更新分支                                                                                | ⬜   |
| 9   | 三端（Angular / React / Vue）；ADMIN-US-225 预置的合并者、编辑者账号与一个直接推送空间                                                                | 以三个应用为目标运行同一份两账号用例（含第 3 条的真实冲突与第 5 条的超限）                                                                                                                      | 结果、文案与 testid 一致，任一端缺入口即失败；服务端命令与迁移与框架无关，注明只跑一份                                                                                                                                                                                                                                                                                                                       | ⬜   |

状态符号：⬜ 未开始 / ⚠️ 进行中或有保留 / ✅ 通过

验收证据：尚未实现。交付时按 AC 编号补测试文件与复验命令，三端各有同层证据。

## 技术笔记

未带前缀的路径相对协作包源码 `rxdb-admin-template/packages/collaboration/src/`；以 `packages/collaboration/`、`deploy/` 开头的相对产品根 `rxdb-admin-template/`。

**位置规则（接在 ADMIN-US-249 的「保存即得名」上）**

- 判定放 `client/branch-state.ts`（ADMIN-US-249 新增）：空间为直接推送（ADMIN-US-243 的 `protectionOf(policy.stages)`），且团队库的授权快照同时有 `edit` 与 `merge`，工作分支保存后不得名，停在主干位置。阶段配置在线取团队页（`reader.ts` 的 `team()`），离线读 ADMIN-US-237 空间目录缓存里 243 存下的那份。任一来源未知时按「不是直接推送」处理，照常得名。
- 团队页重读与授权快照变化之后复判。不再满足条件（空间改档、失去合并权）时，未命名且带修改的工作分支立即按 249 的规则得名，修改留在这条分支上。条件重新满足时，系统起名、仅在此设备的分支回到未命名；用户起名的分支不动。
- 芯片（`client/branch-chip.ts`）：`data-branch-state` 仍为 `trunk`；数字沿用 `branch-chip-unpushed`，文字改为「n 项尚未进入主干」；有已上传的内容时为「n 项已上传、尚未进入主干」，并加 `data-trunk-pending="uploaded"`。上下文条（`client/branch-context.ts`）在主干位置且 ↑N 大于 0 时出现。
- ↑N 在主干位置的口径是「尚未进入主干的记录数」（C07）：工作树条目，加上工作分支上尚未并进主干的全部版本所改的记录，去重。ADMIN-US-227 的算法只数云端分支头之后的版本，已上传未合并的版本要补进来。

**推送的分流（ADMIN-US-229 的内核推送命令）**

- 在主干位置且满足位置规则：走直接推送。在命名分支上：照 229 推到分支，主干不变。
- 直接推送的步骤：检查未保存输入 → 离线或 ↑0 直接返回 → 预检条数，超限转分批 → 确认条 → 取 ADMIN-US-250 的跨标签页锁（推送占用方式，不挡保存）→ `commit()`，说明取确认条的文字 → `exportCommits()` → 发复合命令 → 成功后按 ADMIN-US-235 落地。
- 确认条（`client/push-confirm.ts`，229 新增）复用同一份清单，去向一行换成「推送后直接进入主干」；本机 ↓N 大于 0 时加一行，写明有几个主干新版本会一并落到此设备。
- 被拒之后本机的状态：版本已经存在工作分支上、没有上传。它仍计入 ↑N；再次推送重发的是同一个版本、新的幂等键。冲突的出路是拉取：工作分支仅在此设备且与主干新版本有同字段冲突，落在 ADMIN-US-230 的常驻提示上，由 ADMIN-US-256 重放并逐项选择；重放后旧版本随旧工作分支删除，再推送生成新的版本。

**服务端：直接推送复合命令（暂名 `direct_push`）**

- 字段：`taskId`（工作分支的云端标识，249 建分支时在本机生成）、`base`（工作分支的起点）、`commits`（平台交换记录，1～100 个，请求不超过 4 MiB）、`title`（确认条里的说明）。
- 裁决顺序，全部在一次 `execute()` 里，任一步不满足即抛错、整笔回滚：
  1. 同时持有 `edit` 与 `merge`（`server/access.ts` 的 `authorize()`），否则 `forbidden`。
  2. 当前策略为零个审批阶段，否则 `state`。策略在取得治理行锁之后读取。
  3. 本次版本改到的记录去重后不超过单次上限，否则 `limit`；ADMIN-US-248 的配额判定也在这一步。
  4. `taskId` 尚不存在，否则 `exists`；`base` 在主干第一父链上（ADMIN-US-229 新增的预加载），否则 `ancestry`。
  5. `server/tasks.ts` 的 `acceptChain()`：普通版本、父链首尾相接、作者是调用者、指纹与前像核对。
  6. 三方合并：B 是 `base` 时的主干记录，S 是 B 加本次版本的单元，T 是当前主干，只取双方改过的记录。`records.ts` 的 `mergeRecords()` 不带冲突选择；有冲突即 `conflict`，`details` 带冲突的记录与字段，至多 100 处。
  7. `resultChecks()`；有不通过即 `checks`，`details.checks` 逐条给出。
  8. 写入：分支行（带隐式标记）、变更请求行（带隐式标记，直接为已合并）、合并预览行、合并版本（父为 T 与 S，作者是调用者，说明取 `title`，不加 `Merge` 前缀）、主干记录与键索引、逐记录变更日志、主干头。审计与回执由 `execute()` 照常各写一条。结果带回新的主干头、分支与变更请求标识、合并预览标识、来源版本与当时的策略（同今天 `merge()` 的结果），审计详情因此含策略修订号与合并人（ADMIN-US-212 AC#4 保留的部分），客户端用主干头做落地。
- 「同一事务里刚生成的预览不再重算」：今天 `merge()` 会再跑一遍 `mergeRecords()` 并与预览存下的变更逐字比对，防的是事务外生成的预览被换值。复合命令的预览就在本事务里生成，直接用它写入。把 `merge()` 里写主干的部分（合并版本、`effects.shared`、`effects.log`）抽成公共函数，三条命令共用。
- 预加载（`server/plan.ts` 新增一种声明，`server/content.ts` 按它读）：命令里的版本哪些已存在、`base` 是否在主干第一父链上、三方输入。`server/merge-inputs.ts` 的 `mergeInputs()` 今天用 `store.path(plan.source, plan.base)` 与 `store.changes()` 从提交表读来源侧的单元；复合命令的版本还没入库，改为可由调用方传入来源侧单元。核对前像要用的父内容就是 B 在这些记录上的取值，与合并输入共用一次读取。
- 加锁（`server/scope.ts`）：治理行共享锁 → 主干引用排他锁 → 读分支标识判重。策略命令对治理行加排他锁，两者串行：修改保护级别先提交，本命令按新策略被拒（C10、AC#6）。
- 接入点：`server/service.ts` 的指纹复算清单、`server/engine.ts` 的 `requestFingerprint()`（带版本的命令只取版本标识与指纹）与回执重放时的所有者复核，都把本命令加进去；`server/input.ts` 加字段白名单；`server/contract.integration.spec.ts` 的命令清单随之增加。

**服务端：合并已推送的分支（暂名 `merge_branch`）**

- 用于命名分支的「合并到主干」与超限分批的最后一步。字段：`taskId`、`expectedSource`（客户端看到的分支头）、`title`。
- 校验：调用者是所有者，同时持有 `edit` 与 `merge`，零个审批阶段，分支头等于 `expectedSource` 且不等于起点，分支没有已合并的变更请求，也没有进行中的变更请求（有则 `exists`；这时主动作不出现，沿用上下文区现有的查看变更请求入口，合并在变更请求页里按现有规则进行）。之后同上面的第 6～8 步，来源侧单元照常从提交表读（现有的 `inputs` 声明）。这条命令建的变更请求不带隐式标记。
- 加锁：分支名下的变更请求行 → 主干引用排他锁 → 分支引用共享锁，再确认期间没有新建变更请求（`upload` 的现有写法）。
- 冲突时提示更新分支，由 ADMIN-US-256 处理；本故事不在这条命令上接受冲突选择。

**隐式标记与读面**

- 新增一个迁移：`admin_private.tasks` 与 `admin_private.prs` 各加 `implicit boolean NOT NULL DEFAULT false`。任务表对专用角色只有读取与插入权限，标记因此只能在登记时写下，此后不变；只读投影 `admin_tasks`、`admin_prs` 带出这一列；两张表各加一个只含非隐式行的部分索引，供默认列表使用。按 ADMIN-US-217 的规则登记进 `deploy/migrations.json`，`migration-check` 的目录快照随之更新，ADMIN-US-220 AC#4 的权限清单复验。
- 规则：只有复合命令一次建出的分支与变更请求是隐式的。命名分支的「合并到主干」与超限分批走的是已登记的普通分支，照常列出，状态为已合并。
- 默认列表过滤隐式行：`reader.ts` 的 `team()` 里变更请求一窗与我的分支一窗；分支下拉（ADMIN-US-249）与之后的分支页、团队分支、变更请求列表沿用。团队页的体积不随隐式记录增长，由 ADMIN-US-248 AC#1 复测。
- 历史页按主干版本读取，不受过滤影响。两条新命令的审计动作要进 ADMIN-US-259 的事件文案登记表。ADMIN-US-248 第二步的归档只认这两列。

**单次上限、Edge 预算与超限分批**

- 上限是一份常量（放 `commit.ts`，与 `commitBatchLimit`、`requestBodyLimit` 并列），客户端预检与服务端判定共用，按 ↑N 的口径计。默认 5000，本轮不做成按部署可配。
- 客户端 `client/api.ts` 对平台的资源上限回应（546）会用同一个请求自动重发，最多 4 次。上限定得过高时，用户看到的是长时间等待后的「暂时不可用」，所以上限必须取实测达标的档位。
- 超限分批（C10）：预检在 `commit()` 之前。逐批存成版本并上传沿用 ADMIN-US-229 的分批逻辑（`client/push-split.ts`，229 新增），首批上传时登记分支（非隐式，名称取推送说明）；全部到达后发 `merge_branch`。上传与进入主干不在同一个事务里。
- 「已上传、尚未进入主干」落在本机记录（`client/task-ledger.ts`）：分支标识、已上传到的版本、进入主干用的幂等键。刷新或重开后由它恢复显示与重试。停留在这个状态时在「需要处理」里出一条（`client/attention.ts`，ADMIN-US-232 新增；类型登记为超过上限），出路是重试；合并被拒是因为冲突时出路是拉取并更新分支，更新后重试。同步中心待推送清单里的对应行加标记（ADMIN-US-231 的 Out of Scope 指向本故事）。
- 期间空间被改为需要审核：这条分支按普通的已推送分支处理，得名后由所有者经变更请求取得批准（C10）。
- 分批路径的总量另有上限：一次合并里双方改过的记录合计不超过 10000 条（`mergeRecords()` 末尾的 `assertRecords()`）。超过时确认条直接说明不能一次进入主干、需要分几次修改，不开始上传。

**本机落地**

- 复用 ADMIN-US-235 的合并人一侧：以回执的 `head` 为界做一次主干拉取，结果提示用同一个部件（`client/merge-landing.ts`）。落地被打断、回执不确定时不快进，这次合并计入 ↓N（C07）。
- 推送途中新保存的修改留在旧工作分支上、相对 S。落地后按 235 的搬迁规则挪到新的工作分支：没有同字段冲突就搬，仍显示为主干位置的「n 项尚未进入主干」；有冲突不搬，进「需要处理」。
- 命名分支合并成功后，我正停在这条分支上且没有未推送修改：落地后回到主干位置，分支状态为已合并。

**结果不确定、幂等与多标签页**

- 幂等键与版本标识在发送前写进本机的待确认记录（ADMIN-US-232 按分支保存的那一份）。重试复用两者，服务端按回执原样返回（保留 30 天）；同一幂等键配不同的版本被 `idempotency` 拒绝。
- 连点由内核命令状态机挡住（进行中拒绝再次进入）；另一个标签页由 250 的跨标签页锁挡住，结束后经广播跟随。

**权限登记与负例**

- 入口登记进 ADMIN-US-242 的功能权限表（`space-features.ts`）：推送后直接进入主干需要 `edit` 与 `merge` 且空间为直接推送；「合并到主干」主动作需要 `edit` 与 `merge`、且是分支所有者。`server/space-features.contract.spec.ts` 的权限组合矩阵加上两条新命令。
- AC#6 的负例用 ADMIN-US-225 的绕过界面助手：断言 403 与错误码，并比对命令前后经读取投影读到的主干头、分支与变更请求。

**三端对称**

- 位置规则、推送分流与落地都在 ADMIN-US-227 的内核里；确认条、芯片、上下文条、结果提示是协作包的一份原生 DOM，三端不各写一份。
- 顶栏主动作位由本故事建立：在同步组（`client/sync-group.ts`）的同步中心开关之后渲染一个按钮，testid `sync-main-action`，`data-action` 本故事只有 `merge-to-main`；折叠级别 1 时并入同步中心（227 的折叠规则）。内核键清单 `syncWorkbenchKeys` 增加 `protection` 与 `mainAction`，三端绑定随对称性测试一起补齐。ADMIN-US-262 在同一个位置加入送审与请求合并。
- 新 testid 与属性登记进 ADMIN-US-227 的契约文档；文案进 `messages.ts`，中文与英文各一份。ADMIN-US-243 设置页里「直接推送」一档的说明同批改为「有合并权的成员推送即进入主干；其他成员推送到自己的分支，经变更请求由有合并权的成员合并」。

**需在 ADMIN-US-226 验证**

- V5：本机在新起点上重放的结果与服务端合并预览逐字一致。它不通过时，冲突处理后的再次推送可能再被拒，本故事保持 Blocked。
- V6：复合请求（上传、生成预览、合并）在 5000 条一档 CPU 不超过 1.5 秒、内存不超过 128 MB。不达标时把常量下调到达标的最大档并同步改 AC#5 的默认值；1000 条仍不达标则本故事不进入本轮。
- V6 的一万条一档同时是分批路径最后一步的依据：`merge_branch` 不含上传，耗时不高于同档的复合请求。该档超出 2 秒硬限时，分批路径的总量上限随之下调。
- ADMIN-US-248 第一步在 5 万个主干版本的规模上复测复合请求的三档。

**用例**

- 引擎层（`server/engine.spec.ts`）：八步裁决各自的拒绝与零变化、幂等重放、策略并发。集成层（`server/repository.integration.spec.ts`）：真实 PostgreSQL 上与 `policy`、另一条 `merge` 交错。基准（`packages/collaboration/scripts/edge-resource-benchmark.mjs`）：V6 留下的测量专用入口换成正式命令复跑。浏览器层放 ADMIN-US-225 的三端外壳用例目录，按轮次号等待。

## 实现文件

- `rxdb-admin-template/supabase/migrations/`（新增一个迁移）—— 任务表与变更请求表的隐式标记、两个只读投影带出该列、默认列表用的部分索引
- `rxdb-admin-template/deploy/migrations.json` —— 登记新迁移及其回滚说明
- `rxdb-admin-template/packages/collaboration/src/server/governance.ts` —— 新增直接推送与合并已推送分支两条命令；从 `merge()` 抽出写主干的公共部分
- `rxdb-admin-template/packages/collaboration/src/server/tasks.ts` —— `acceptChain()` 供复合命令复用；登记带隐式标记的分支
- `rxdb-admin-template/packages/collaboration/src/server/merge-inputs.ts` —— `mergeInputs()` 的来源侧单元可由调用方传入
- `rxdb-admin-template/packages/collaboration/src/server/plan.ts`、`rxdb-admin-template/packages/collaboration/src/server/content.ts` —— 复合命令的预加载声明与读取
- `rxdb-admin-template/packages/collaboration/src/server/scope.ts` —— 两条新命令的加载与加锁顺序
- `rxdb-admin-template/packages/collaboration/src/server/engine.ts`、`rxdb-admin-template/packages/collaboration/src/server/service.ts` —— 计划与执行接入新命令；请求指纹、回执重放与指纹复算的命令清单
- `rxdb-admin-template/packages/collaboration/src/server/input.ts`、`rxdb-admin-template/packages/collaboration/src/model.ts` —— 两条命令的字段；分支与变更请求的隐式标记
- `rxdb-admin-template/packages/collaboration/src/server/pg-workspace.ts` —— 写回隐式标记
- `rxdb-admin-template/packages/collaboration/src/commit.ts` —— 直接推送的单次上限常量
- `rxdb-admin-template/packages/collaboration/src/rows.ts`、`rxdb-admin-template/packages/collaboration/src/reader.ts` —— 投影新列；团队页的两个窗口过滤隐式行
- `rxdb-admin-template/packages/collaboration/src/client/branch-state.ts`（由 ADMIN-US-249 新增）—— 位置规则与复判
- `rxdb-admin-template/packages/collaboration/src/client/branch-chip.ts`、`rxdb-admin-template/packages/collaboration/src/client/branch-context.ts`（由 ADMIN-US-249 新增）—— 主干位置的计数文字与上下文条
- `rxdb-admin-template/packages/collaboration/src/client/sync-workbench.ts`（由 ADMIN-US-227 新增）—— 推送分流、主干位置的 ↑N、`protection` 与 `mainAction` 两个键
- `rxdb-admin-template/packages/collaboration/src/client/sync-group.ts`（由 ADMIN-US-227 新增）—— 顶栏主动作位与「合并到主干」
- `rxdb-admin-template/packages/collaboration/src/client/push-confirm.ts`、`rxdb-admin-template/packages/collaboration/src/client/push-split.ts`（由 ADMIN-US-229 新增）—— 直接推送的去向、一并落地的版本数、超限时的分批入口；分批按直接推送的单次上限触发
- `rxdb-admin-template/packages/collaboration/src/client/controller.ts`、`rxdb-admin-template/packages/collaboration/src/client/team-tasks.ts` —— 发送两条新命令；分批后的进入主干与重试
- `rxdb-admin-template/packages/collaboration/src/client/task-ledger.ts` —— 「已上传、尚未进入主干」的落盘
- `rxdb-admin-template/packages/collaboration/src/client/attention.ts`（由 ADMIN-US-232 新增）、`rxdb-admin-template/packages/collaboration/src/client/sync-center.ts`（由 ADMIN-US-231 新增）—— 中间状态的条目与待推送清单里的标记
- `rxdb-admin-template/packages/collaboration/src/space-features.ts`（由 ADMIN-US-242 新增）—— 登记两个入口
- `rxdb-admin-template/packages/collaboration/src/messages.ts` —— 芯片、上下文条、确认条、结果提示、各类拒绝原因与设置页说明的中英文词条
- `rxdb-admin-template/packages/collaboration/src/server/engine.spec.ts`、`rxdb-admin-template/packages/collaboration/src/server/repository.integration.spec.ts`、`rxdb-admin-template/packages/collaboration/src/server/contract.integration.spec.ts` —— 先写红测试：裁决顺序、零残留、幂等、并发与专用角色可执行
- `rxdb-admin-template/packages/collaboration/src/client/controller.spec.ts`、`rxdb-admin-template/packages/collaboration/src/client/team-tasks.spec.ts` —— 位置规则、分流、被拒后的本机状态、分批续做
- `rxdb-admin-template/packages/collaboration/scripts/edge-resource-benchmark.mjs` —— 用正式命令复跑复合请求各档
- `rxdb-admin-template/packages/collaboration/e2e/shell/`（由 ADMIN-US-225 新增的目录）—— 直接推送的三端两账号用例（新增）
- `rxdb-admin-template/packages/collaboration/README.md` —— 命令清单、单次上限、隐式记录与 testid 契约

## References

- [同步、空间与分支体验重做：方案与实施计划](../../plans/sync-workbench-redesign-tasks.md)（待确认决策第 2、6 项；风险「直接推送把合并变成高频」）
- [协作共享契约](../../collaboration-contract.md)：C06 的补充、C07（计量与显式边界的例外）、C09（隐式分支）、C10
- [决策 D-14～D-24](../../decisions.md#d-14单一数据通道)：D-15、D-16、D-19
- [ADMIN-EPIC-009](../../epics/ADMIN-EPIC-009.md)
- 前置：[ADMIN-US-243 空间设置：主干保护与审批阶段配置](ADMIN-US-243-space-settings-protection-stages.md)
- 前置：[ADMIN-US-229 顶栏显式推送](ADMIN-US-229-explicit-push.md)
- 前置：[ADMIN-US-230 顶栏显式拉取：主干落地并立即可见](ADMIN-US-230-explicit-pull-visible.md)
- 前置：[ADMIN-US-256 更新分支：把主干新版本并进仅在此设备或未送审的分支](ADMIN-US-256-update-branch-local-or-unreviewed.md)
- 前置：[ADMIN-US-248 空间规模、配额与保留](ADMIN-US-248-space-scale-quota-retention.md)
- 前置：[ADMIN-US-212 有权限合并与原子提交](ADMIN-US-212-authorized-atomic-merge.md)（AC#4 的入口形态由本故事接替）
- 前置：[ADMIN-US-235 合并之后的本机落地](ADMIN-US-235-after-merge-local-landing.md)
- 验证：[ADMIN-US-226 阶段 0 技术验证与平台缺口立项](ADMIN-US-226-tech-validation-platform-gap-stories.md)（V5、V6）
- 前序阶段：[ADMIN-US-227 同步工作台内核、三端同名绑定与顶栏同步组](ADMIN-US-227-sync-workbench-kernel-bindings-header.md)、[ADMIN-US-249 工作分支：保存即有分支与顶栏分支芯片](ADMIN-US-249-working-branch-and-branch-chip.md)、[ADMIN-US-250 本机一致性保护](ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md)、[ADMIN-US-231 同步中心](ADMIN-US-231-sync-center.md)、[ADMIN-US-232 需要处理](ADMIN-US-232-needs-attention-divergence-uncertain-session.md)、[ADMIN-US-242 按角色显隐](ADMIN-US-242-role-based-visibility.md)、[ADMIN-US-255 看得懂的差异与冲突处理](ADMIN-US-255-readable-diff-conflict-resolution.md)
- 后续：[ADMIN-US-262 一步送审与请求合并](ADMIN-US-262-one-step-submit-request-merge.md)、[ADMIN-US-263 审核一屏完成](ADMIN-US-263-single-screen-review-merge-checklist.md)、[ADMIN-US-266 个人空间：每个账号自带、推送即上云](ADMIN-US-266-personal-space.md)、[ADMIN-US-258 版本历史、对比与恢复](ADMIN-US-258-version-history-compare-restore.md)、[ADMIN-US-259 空间审计日志](ADMIN-US-259-space-audit-log.md)
- 既有测量：[ADMIN-US-220 协作服务只部署 Supabase 即可运行](ADMIN-US-220-supabase-only-deployment.md)（AC#3）、[ADMIN-US-218 差量提交与有界命令成本](ADMIN-US-218-delta-commits-bounded-cost.md)
- 平台能力：[US-306 工作树与提交操作](../../../../requirements/stories/collaboration/US-306-working-tree-commits.md)
- 平台能力：[US-319 导入远端提交：保留提交身份并快进分支头](../../../../requirements/stories/collaboration/US-319-remote-commit-import.md)
