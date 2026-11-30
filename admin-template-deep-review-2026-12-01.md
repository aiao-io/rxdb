# rxdb-admin-template 分支深度评审报告

- 评审日期：2026-12-01
- 基线：`main` = `origin/main` = `d04de257667a89dbbec80acbfaa9f6ba4ed495cb`
- 分支：`admin-template`（评审时 HEAD = `d2f7884c`，含 `1cf75316`→`d2f7884c` 的 3 个需求增量提交）
- 执行方式：Workflow 四阶段（分块查找 → 遗漏批评 → 对抗验证 → 分域汇总），共 185 个评审 agent、约 2.5 小时、并发 16

## 一、评审范围与方法

**代码**：分支相对 main 的全部差异，剔除生成物（pnpm-lock、CHANGELOG、`.last-run.json`、api-baseline）、证据产物（deploy/evidence、plans/evidence）、纯重命名与纯删除文档后，**45 个分块 + 三框架对称性专项，共覆盖 99,476 行**。每个分块由独立评审员按统一标准找问题（correctness / reactivity / security / concurrency / perf / tests / api-design，另查 CLAUDE.md 铁律：TS strict、零 ESLint 警告、嵌套 ≤3、TSDoc、三框架对称、无兜底、TDD）；collaboration 包、working-tree、supabase 适配器、契约专项与需求故事还各做了一轮「遗漏批评」。

**需求**：`rxdb-admin-template/requirements` 全部文档（75 篇故事 + plans + epics + 总纲）+ 仓库根 `requirements/` 旧树改动；既有设计评审 `requirements-design-review-2026-11-30.md`（357 条、Q1~Q8）作为交叉基准——只报新问题或状态变化，不重复其发现。

**验证**：301 条候选发现全部经对抗式实证验证——每条由怀疑论 agent 读实际代码/文档找反证后裁决，0 条未经裁决。

## 二、总体结论

| 裁决 | 数量 |
| --- | --- |
| CONFIRMED | **268**（critical 0 / major 12 / minor 227 / nit 29） |
| REFUTED（误报，已剔除） | 32 |
| UNCERTAIN | 1 |

类别分布：correctness 92、consistency 65、tests 32、docs 18、perf 15、traceability 10、quality 10、reactivity 7、concurrency 6、api-design 6、security 5、sync 2。

**没有 critical 级发现**。数据丢失、安全漏洞、契约破坏层面没有坐实的问题；风险集中在 12 条 major（正确性/性能/需求矛盾）与大量 minor 的健壮性细节。

**值得肯定的部分**：
- 契约专项交叉核对（collaboration-contract.md ↔ schema.json ↔ 9 个迁移 ↔ 引擎实现）高度一致，仅 2 条低危发现；
- 30 条已交付故事的 Done 标注与实现、证据、迁移全部对得上（无代码缺失、无假完成）；
- 增量需求更新（2026-11-30 拍板落地）质量高：八项「先定的方向」已定案、roadmap 各阶段补了验证门槛与 Blocked 处置，状态账（30 Done / 44 Backlog）一致。

## 三、12 条 major 一览

代码侧（7 条）：

1. **React 搜索面板永久挂起 + 订阅泄漏** — [record-search.ts:39](rxdb-admin-template/apps/react/src/app/shell/record-search.ts#L39)：trim 不掉的不可编译查询（`-`、`。`、`!`、零宽空格）进入 search() 后，状态机 idle 短路使 firstValueFrom 永不结算，面板 loading 永久挂起直到下一次输入，期间句柄与数据订阅泄漏。
2. **邀请 expiresAt 用客户端时钟且零余量** — [admin-view.ts:174](rxdb-admin-template/packages/collaboration/src/client/admin-view.ts#L174)：`Date.now() + 7 天` 与服务端 `env.now` 校验对撞，客户端快 1 秒即所有邀请创建/重发被拒，且错误词条误导。
3. **fetch 无超时/无 AbortSignal** — [api.ts:76](rxdb-admin-template/packages/collaboration/src/client/api.ts#L76)：一条半开连接挂起的命令冻结整个变更命令队列（建 PR/审核/合并/上传全部排队），只能刷新页面。
4. **登录页 initialize 失败无重试路径** — [login-view.ts:66](rxdb-admin-template/packages/collaboration/src/client/login-view.ts#L66)：离线首开再联网或端点瞬时不可达时，永久显示「正在连接认证服务…」spinner、按钮禁用；为支持重试而写的 started 复位成了死代码。
5. **审计详情随合并改动量放大到约 4 MiB** — [engine.ts:204](rxdb-admin-template/packages/collaboration/src/server/engine.ts#L204)：candidate 的 resolutions（上限 10000 条）整包写入成员可读的 `public.admin_audit`，任何成员每次打开团队页/翻审计页重复下载约 4 MiB（字节预算测试的 80 倍），直接违背该函数 TSDoc 声明的不变量；预算测试造数方式看不到此路径。
6. **唯一键按落库原始形态比较** — [checks.ts:176](rxdb-admin-template/packages/collaboration/src/checks.ts#L176)：`0`/`1` 与 `true`/`false`、同日不同日期文本双双通过唯一检查，重复永久漏检。
7. **mount.ts（448 行编排逻辑）零单测** — [mount.ts:209](rxdb-admin-template/packages/collaboration/src/client/mount.ts#L209)：缺陷密度最高的模块无任何测试，违反 TDD 铁律。

需求侧（5 条）：

8. **根 epic-015/017 与已定案方向相反** — [epic-015-identity-scoped-sync.md:55](requirements/epics/epic-015-identity-scoped-sync.md#L55)：「Admin 协作链路不动/协作包保持现状」与 2026-11-30 已定案的产品方向矛盾（既有评审 G-03 的状态升级）。
9. **空间标识两种模型互相矛盾** — [sync-workbench-redesign-tasks.md:127](rxdb-admin-template/requirements/plans/sync-workbench-redesign-tasks.md#L127)：信息架构「可逆地编码团队与应用」与 D-21/C01 修订②「服务端生成 UUID」冲突，US-237 的实现者会面对两套标识模型。
10. **配额判定无并发串行化定义** — [ADMIN-US-248:133](rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-248-space-scale-quota-retention.md#L133)：按现有锁顺序，并发上传可双双越过配额判定，硬上限被打破且无并发边界用例。
11. **US-262 与 US-229/228 矛盾** — [ADMIN-US-262:108](rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-262-one-step-submit-request-merge.md#L108)：「本机提交历史留在原处」与 229/228 已定义的下线直接冲突。
12. **US-239 依赖的能力无人认领** — [ADMIN-US-239:141](rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-239-first-load-offline-import-local.md#L141)：其依赖的「夹具直接造版本」能力在整个需求集内无任何故事认领。

## 四、建议优先级

1. **代码修复（建议按上面的 1~6 顺序）**：搜索面板挂起+泄漏 → 邀请时钟余量 → fetch 超时重发（服务端按回执去重，重发安全）→ 登录重试 → 审计详情裁剪（只记条数与 PR 标识，并在字节预算测试补大 resolutions 用例）→ 唯一键类型归一（0/1 与 true/false 同口径）。
2. **补测试**：mount.ts 单测（覆盖本轮 3 处已确认缺陷的回归）。
3. **需求文档修订**：epic-015/017 措辞与定案方向对齐；计划第 127 行与 US-237 技术笔记改按「服务端 UUID + 目录查询」模型；US-248 补配额判定的串行化与并发用例；US-262 澄清提交历史去向；US-239 的夹具能力指定认领故事或改为显式依赖。

## 五、覆盖说明与已知限制

- 排除项：`deploy/evidence`、`requirements/plans/evidence`（证据产物）、生成文件与锁文件、纯重命名（0 改动）、纯删除的 md 文档。
- 验证阶段的 file:line 基于评审时 HEAD（`d2f7884c`）；此后新提交若触及相关文件，行号需重新核对。
- 32 条 REFUTED 已被验证阶段剔除（各章节附反驳理由抽样，反驳质量经抽查可靠）。
- 本报告在 `tmp/` 下（gitignored）；如需纳入 `requirements/reviews/` 跟踪存档，可移动文件后提交。

---
# 一、协作引擎代码评审（collaboration 包 + 契约专项）

CONFIRMED 132 条（critical 0 / major 6 / minor 107 / nit 19）、REFUTED 18 条、UNCERTAIN 0 条。

## critical

（无）

## major

### [major] [escalation] 邀请 expiresAt 用客户端时钟且零余量：客户端时钟稍快于服务端 1 秒即每次创建/重发邀请都被拒，错误词条还具误导性 — rxdb-admin-template/packages/collaboration/src/client/admin-view.ts:174
- 证据：invite() 提交 `expiresAt: Date.now() + 7*86400000`，完全以客户端时钟为基准、无任何余量。服务端 membership.ts:85 校验 `command.expiresAt > env.now && command.expiresAt <= env.now + 7*86400000`，等价于要求 clientNow <= serverNow——任何正向时钟偏差（手动调钟、无 NTP 的笔记本、VM 漂移，偏差 1 秒即可）都使 expiresAt 落在服务端窗口之外。失败场景：时钟快几秒的用户每次点「创建邀请链接」/「重发邀请」都被服务端拒绝，显示的错误词条是误导性的「邀请有效期必须在七天内」，用户无法得知原因、重试无效，邀请功能对该用户完全不可用。由第一轮 minor 上调为 major（触发条件常见、功能整体不可用且错误信息误导）。
- 建议：客户端少算一段余量（如 7 天 − 5 分钟），或由服务端在响应中返回服务器时间供客户端取基准；错误词条补充时钟偏差提示。

### [major] initialize 失败后没有任何重试路径：离线首开再联网或配置端点瞬时不可达时，登录页永久显示「正在连接认证服务…」spinner、按钮禁用，只能手动刷新 — rxdb-admin-template/packages/collaboration/src/client/login-view.ts:66
- 证据：`unavailable = !controller.online || !controller.auth`，`auth` 只有在 AuthSession.initialize() 成功后才存在；initialize 在登录页挂载时只调用一次（login-page.ts:101），失败后没有任何调用方重试——login-page.ts 的 online/offline 事件只调 render()，mount.ts 的 connectivity 只调 controller.reconnect()，而 session.reconnect() 在 ready=false 时直接 return（session.ts:212-215），AuthSession.initialize 里为支持重试而把 started 置回 undefined 的 catch（session.ts:172-175）成了死代码。失败场景：(a) 首次使用离线打开登录页 → initialize 抛「首次使用需要联网登录」→ 用户联网 → online 事件只重绘 → 显示带 spinner 的「正在连接认证服务…」、两个按钮永久禁用，必须手动刷新；(b) 配置端点瞬时不可达（DNS 抖动、5xx、captive portal）同样死胡同。主应用（mount.ts:428）同样只初始化一次。
- 建议：在 online 事件/重连路径中对「auth 仍为 undefined 且非 offline 原因」重新调用 initialize（配合 session.ts 已有的 started 复位机制）；initialize 的瞬时可重试错误（网络/5xx）应自动重试或提供「重试」按钮。

### [major] [escalation] mount.ts 编排逻辑（448 行）零单测，第一轮 7 条缺陷中 4 条集中在此文件，minor 低估了风险 — rxdb-admin-template/packages/collaboration/src/client/mount.ts:209
- 证据：仓库内不存在 mount.spec.ts，也没有任何 spec 引用 mountCollaboration（只有 history-view.spec.ts:269 复刻了它的重绘顺序）。该文件是三端共享界面的唯一编排点——编辑器生命周期（syncEditor 先作废报告入口再卸载）、会话守卫（guardLogout→ensureSaved）、Presence 上报、离线外壳、焦点与草稿恢复全部在此接线；第一轮发现的 4 处缺陷（148/209/214 行的守卫顺序与事件吞掉）都是几行单测即可捕获的类别，本轮又在此文件新增 3 处（155/278/368 行）。零覆盖违反项目铁律「TDD：改动必须带测试」，且该文件正是缺陷密度最高的模块。
- 建议：补 mount.spec.ts，至少覆盖 syncEditor 卸载/丢弃输入联动（unsaved.close() 返回值驱动 discardedInput 提示）、typing 守卫对渲染的抑制、restoreFocus 选区恢复、pendingView 两分支、卸载监听清理；优先为本轮已确认的 3 处缺陷（acceptInvitation UI 复位时机、formDrafts.restore 异常、message 门控）写回归测试。

### [major] [escalation] fetch 无超时/无 AbortSignal：一条挂起请求冻结整个变更命令队列，需刷新页面才能恢复 — rxdb-admin-template/packages/collaboration/src/client/api.ts:76
- 证据：`send()` 直接 fetch 无任何超时机制，服务端接受连接后不回包（半开连接、代理停滞）时 promise 永不 settle。controller.ts 的 `enqueue()`（controller.ts:1080-1085）把所有非 lightweight 命令串行挂在上一笔 mutation 的 settled promise 上，一笔挂起的命令让之后所有命令（建 PR、审核、合并、上传）永久排队不执行；mount.ts 的 perform busy 计数器同样停在 >0，aria-busy 常亮。唯一出路是刷新页面（靠 sessionStorage 的 pending 记录重放恢复）。另外 retryPolicy 的类 TSDoc（api.ts:27-31）把「超时」列为可自动重发的「命令入口暂时不可用」情形，但实现里根本没有超时探测，该承诺永远无法兑现。失败场景：移动网络切换导致一条命令的 TCP 连接半开挂起 → 用户在此页签内的所有云端操作全部静默排队，界面转圈，直至刷新。
- 建议：给 fetch 加 AbortSignal.timeout（如 30s），超时视同网络失败按 retryPolicy 用同一 operationId 重发（服务端按回执去重，重发安全）；超时错误统一包装为 CollaborationError('unavailable')，兑现 TSDoc 契约并给出可翻译文案。

### [major] candidate 的 resolutions（input.ts 允许 10000 条且 value 完全无大小校验，单请求体上限 4 MiB）经 engine.ts:204 auditDetails 整包进入审计 details 并原样写入成员可读的 public.admin_audit：任何成员展开团队页审计时间线（最近 50 条完整 details）或翻审计页都会重复下载这约 4 MiB，直接违背 engine.ts:195-201 TSDoc『审计不随单次合并的改动量增长』的设计不变量 — rxdb-admin-template/packages/collaboration/src/server/engine.ts:204
- 证据：engine.ts:204 把 command 原样展开进审计 details（只剔除 tokenHash/email/commits/schema），candidate 的 resolutions 经 input.ts 允许最多 10000 条、请求体上限 4 MiB（commit.ts:22），一条候选审计事件可达约 4 MiB。reader.ts 的 recentAudit（reader.ts:329-333）把最近 50 条审计事件的完整 details 返回给所有可读成员，referenceSummary 把 audit 摘要纳入整页视图，审计分页每页最多 100 条——每次加载团队页/翻审计页都重复下载这 4 MiB，直到 50 条新事件把它挤出窗口；连续生成候选可让窗口长期满载。read-projections.integration.spec.ts:688-761 有「团队页不随协作活动增长」的字节预算测试（断言 <50 KB），但只用 reply/review 造数、从未用带大 resolutions 的 candidate 命令，预算测试看不到这条路径。失败场景：一个成员提交 10000 条 resolutions 的候选后，所有成员每次打开团队页多下载约 4 MiB JSON（预算的 80 倍以上），弱网客户端团队页不可用，admin_audit（public 表）同时永久膨胀。
- 建议：审计 details 不收录 resolutions 全文（只记条数与 PR 标识），或在读取投影里按事件类型裁剪；同时在预算测试中补一条带大 resolutions 的 candidate 用例，把「团队页不随协作活动增长」的断言钉住。

### [major] [escalation] 唯一键按落库原始形态比较：0/1 与 true/false、同日不同日期文本双双通过唯一检查，键索引同口径致重复永久漏检 — rxdb-admin-template/packages/collaboration/src/checks.ts:176
- 证据：唯一检查用 uniqueKey(entity, field, value) 直接对行里的原始取值 canonical 化（uniqueKey 见 schema.ts:88-90），而 valueRule/comparable 先经 decodeBoolean（0/1↔false/true）与 decodeDate（任意以 YYYY-MM-DD 开头且日期部分真实存在的文本都判为同一字段的有效日期）解码后才决定是否参与比较——即检查接受的等价类与键的等价类不一致。checks.spec.ts:158 的既有用例自己就演示了 '2026-03-01'、'2026-03-01T00:00:00.000Z'、'2026-03-01T08:30:00.000Z' 对同一日期字段全部判为有效，而这些原始串两两不同键；持久化的键索引 recordKeys（schema.ts:263）与合并预读 possibleKeys（server/merge-inputs.ts:68）同样用原始 canonical，三方口径一致，所以重复不但通过合并门禁，还会写进共享数据并永久不再被任何检查发现。失败场景：设备 A（sqlite-wasm 落库形态）写 done: true / dueOn '2026-03-01'，设备 B 写 done: 1 / dueOn '2026-03-01T00:00:00.000Z'，两条记录合并时都通过唯一检查，共享数据出现两个「同值」记录；同一字段不同日期文本还会在三方合并里产生本可避免的冲突。planning.testing.ts 的 Milestone.dueOn 只是 required 而非 unique，没有任何用例覆盖该碰撞。升格理由：检查、键索引、预读三层一致地绕过唯一性保证，且等价形态的多样性由项目自己的测试固定下来。
- 建议：uniqueKey/recordKeys/possibleKeys 对布尔取值先 decodeBoolean 归一、对日期取值先 decodeDate 归一（或直接以解码后的规范形态为键），三层同口径；补用例固定「0/false 同值」「同日不同日期文本」两个碰撞场景在检查、索引、预读三层都被判重。

## minor

### [minor] 预览导入前无上限地整表读取匿名库，超出 importLimit 的拒绝发生在全量物化之后 — rxdb-admin-template/packages/collaboration/src/client/import-anonymous.ts:25
- 证据：readAnonymousRecords 对清单里匹配到的每个实体执行 findAll 不带任何 limit，把所有行读进内存并构建完整 Records；workspace-view.ts 的 importPreview 是在 records 到手、checkRecords 跑完、甚至 readOnlyRecords 把全量表渲染进 DOM 之后，才检查 count > importLimit 并拒绝确认（importLimit 来自 records.ts 的 maxChanges=10000，语义是「单次提交最多 10000 项变更」）。拒绝路径的目的（importLimit 的 TSDoc：超限的在预览时就拒绝确认，不留下一份同步不上去的工作树）在读取上没有任何提前退出。失败场景：匿名库某实体有 10 万+ 行时，点「预览匿名数据导入」先全量读取与渲染（浏览器主线程渲染 10 万行表格还可能卡死），最后才弹「请先在本机工作台分批整理后再导入」。
- 建议：findAll 传 limit（importLimit + 1）并据查询结果给出计数/超限判定，或先只读计数再决定是否读取，把拒绝提前到物化之前。

### [minor] importOrder 文档声明的成环/自引用分支没有测试覆盖 — rxdb-admin-template/packages/collaboration/src/client/import-anonymous.spec.ts:63
- 证据：importOrder 的 TSDoc 明确声明成环场景语义（「关联成环的实体（例如自引用）放在最后，按清单顺序」），实现有专门分支：targets() 跳过 field.target === entity.entity 的自引用、round 循环里 !ready.length 提前 break、最后把未 placed 的环成员按清单顺序追加。但 spec 只测了两条线性链，从未构造过环或自引用。成环分支是这段拓扑排序里最容易写错的部分——round 上限（round < entities.length）是否足够、break 时机、环成员追加顺序——现有测试全部未触及。失败场景：有人把 targets 的过滤删掉或把 round 上限改成 n-1，线性链测试依然全绿，而自引用实体被排到最后、两实体互引会永远 ready 不了。
- 建议：补一个自引用实体用例和一个两实体互引用用例，断言环成员按清单顺序位于末尾。

### [minor] 四处 tasks.find(...)! 非空断言（changes/previewControls/reviewControls/reviewActions）：任务查不到时渲染抛 TypeError，整页 PR 视图崩溃 — rxdb-admin-template/packages/collaboration/src/client/pr-view.ts:312
- 证据：changes()（行 312）、previewControls()（行 507）、reviewControls()（行 677）与 reviewActions()（行 780）都用 `this.controller.snapshot!.tasks.find(v => v.id === pr.taskId)!` 取 PR 的来源任务，随后直接访问 task.head / task.base；这些调用发生在同步渲染路径里（view() 内），一旦 find 返回 undefined，TypeError 会从渲染函数一路抛出，整个 PR 页（列表 + 详情）都无法绘制。同文件与控制器对「任务不在摘要里」是有防御性约定的——header() 行 262 用 `task?.name ?? shortId(...)` 优雅降级，controller.historyRange 注释明确写「PR 与任务不在摘要里时为 undefined」并按 undefined 走占位路径；这三处却用非空断言把同一前提当成不可能。reader.ts 行 252 目前保证窗口内 PR 的来源任务都被补读进 tasks，正常路径下 invariant 成立——但该保证完全依赖 reader 的实现细节（byIds 静默少返回、未来任务清理/归档等都会打破），一旦打破就是全页崩溃而非局部占位。
- 建议：三处与 header/controller 对齐：查不到任务时显示占位或降级文案（如显示短 ID），不中断渲染。

### [minor] applySignals 用信号修订号覆盖团队页读取自身的修订号，读到内容与 revision 不一致可让旧内容冒充最新 — rxdb-admin-template/packages/collaboration/src/client/controller.ts:962
- 证据：applySignals 在 teamChanged 分支执行 `this.adopt({ ...team, revision })`，把 snapshot.revision 固定为批次里最大的信号修订号，而不是团队页读取结果自带的 team.revision。两者可以不一致：loadTeamRequest 的去重会让信号处理直接复用一条在途读取——读取在事件提交前发出、返回的是事件前的旧行（team.revision=8），而信号修订号是 9，此时 adopt 得到「内容 @8、revision=9」：该事件的变更被消费掉了却从未进入 snapshot；`now.revision >= revision` 守卫用的是旧 revision，检不出这种竞态。反向（team.revision=9 > 信号 8）则把 revision 标低，随后同一事件的再处理与 refresh() 第 353 行的单调守卫 `data.revision < this.snapshot.revision` 会各自多整页重读，甚至让一条并发在途的旧读取（rev 8）重新 adopt 覆盖 rev 9 内容。影响：界面可能显示落后于真实状态的团队页（成员、任务、PR 列表），直到下一次 refresh/信号/重连才自愈；权限裁决不受影响（refreshGrants 随后从授权来源实时重读）。竞态窗口需要「读取在事件提交前发出」与广播先于 HTTP 响应到达，在活跃团队上并不罕见。
- 建议：adopt 时取 `team.revision`（或 Math.max(team.revision, revision)），依赖间隙检测（contiguity 检查）而非覆盖来推进；补「信号复用旧读取」竞态用例。

### [minor] upload() 使用回执值缺少 executeCommand 同款的 'value' in receipt 守卫，空回执会抛出裸 TypeError — rxdb-admin-template/packages/collaboration/src/client/controller.ts:1308
- 证据：同一份回执在两个入口的消费方式不一致：executeCommand 第 1172 行先检查 `receipt.status === 'accepted' && 'value' in receipt` 才取 receipt.value!；upload() 第 1306-1309 行只判断 `receipt.status === 'accepted'` 就直接 `receipt.value!`。CollaborationReader.receipt 的返回类型把 value 声明为可选（reader.ts:363），它来自回执行的 result 列。若服务端某条回执的 result 缺失或为 null，result 变为 undefined，第 1311 行的 `demand(typeof result['head'] === 'string', 'invalid', '同步回执缺少版本')` 根本执行不到——`result['head']` 在 demand 之前就抛 TypeError，failure() 会把英文运行时错误原文显示给用户，而设计意图是显示中文词条「同步回执缺少版本」。
- 建议：在 upload() 同样加 `'value' in receipt` 检查（缺失时走 invalid 词条或按 unknown 重新发送），与 executeCommand 口径一致。

### [minor] changeTable 裸下标读 records：Object.prototype 成员名（toString 等）绕过 ?? 兜底，titleOf 对函数对象读 .fields 崩溃 — rxdb-admin-template/packages/collaboration/src/client/diff-table.ts:108
- 证据：`const row = records[change.entityId] ?? { entity: change.entity, fields }` 对 records 做裸属性访问，`??` 只在 null/undefined 时兜底。变更的 entityId 经 safeKey 校验（只排除 __proto__/constructor/prototype），'toString'、'hasOwnProperty'、'valueOf' 都是合法记录标识。当这类 ID 的记录不在 records 快照里（删除提交的「这个版本的完整数据」不含被删记录）时，`records['toString']` 返回继承的 Object.prototype.toString 函数——真值，兜底行不生效——随后 titleOf（records-view.ts:8）在实体有标题字段时执行 `row.fields[entity.title]`，函数对象上 .fields 是 undefined，抛 TypeError，changeTable/historyView 渲染崩溃。records 来自其他成员的不可信上传，仓库里 records.ts 的 rowAt() 正是为此存在（注释明言原型成员名返回 undefined），此处与 records-view.ts:26 都未用它。失败场景：成员经匿名导入/上传创建 id 为 'toString' 的记录、再删除并合并，之后任何成员在「历史与审计」展开该提交即崩溃，持续到该提交滚出视野。
- 建议：改用 rowAt(records, change.entityId) 取行（records-view.ts:26 同改）；补一条 entityId 为 'toString' 的删除提交渲染用例。

### [minor] restore() 对 sessionStorage 值裸 JSON.parse：坏值持久化后每次 renderPage 都在末尾 restore() 处抛 SyntaxError，存储禁用时 remember() 的 setItem 同样每键抛异常 — rxdb-admin-template/packages/collaboration/src/client/form-drafts.ts:59
- 证据：`JSON.parse(saved)` 无 try/catch；restore 在 mount.ts 的 renderPage() 末尾同步调用，异常会打断整个协作面板的重绘，且坏值一直留在 sessionStorage 里，之后每次渲染都失败（持久性失能），用户只能手动清存储自救。该值不是可信输入——同一持久上下文（用户×团队×应用）下多个标签页共享同一个键 `admin-collaboration-form:<context>`，且存储本身可能被环境禁用或篡改；对这类环境性失败应当视为「没有草稿」继续渲染。附带：remember()（第 30 行）里的 sessionStorage.setItem 同样无防护，隐私模式禁用存储时每次按键都抛异常。失败场景：Safari 隐私模式 storage 被禁用，或值被改坏后，协作面板每轮重绘抛 SyntaxError，界面失能且无恢复提示。
- 建议：restore() 用 try/catch 包裹解析，失败视为无草稿继续渲染并清理坏键；remember() 的 setItem 同样捕获异常静默降级；与 controller.pending() 的「清理并返回 null」模式对齐。

### [minor] readConfig 对 localStorage 缓存配置做无保护的 JSON.parse，损坏数据会让 AuthSession 构造/初始化抛出裸 SyntaxError — rxdb-admin-template/packages/collaboration/src/client/session.ts:253
- 证据：readConfig() 直接 `JSON.parse(cached) as AuthConfig`，不校验形状也不捕获异常；它被构造函数里的 adoptCached()（第 123 行）同步调用，也被离线路径 resolveConfig() 调用。localStorage 里的 `admin-collaboration-config:<base>` 一旦损坏（写入被截断、旧版本残留、用户/扩展篡改），SyntaxError 会从 AuthSession 构造函数直接抛给调用方——mount.ts:82 与 login-page.ts:36 都在首屏同步调用 authSession()，没有 try/catch，协作面板挂载或登录页直接崩掉；initialize() 离线路径同样裸抛，且解析出的对象没有形状校验（缺 supabaseKey 的对象会一路传进 SupabaseSession）。同仓库已有既定处理模式（CollaborationController.pending() 用 demand + 清理损坏条目），这里没有对齐。失败场景：旧版本/其它部署写入不兼容的配置 JSON，升级后打开应用即白屏，无法自愈。
- 建议：readConfig 用 try/catch 包裹解析，失败时清理坏键并视为无缓存；与「解析成功后形状校验」（见 session.ts:253 另一条）合并实施。

### [minor] 邀请 expiresAt 用客户端时钟 now+7天，无任何余量；客户端时钟稍快于服务端即全部邀请被拒 — rxdb-admin-template/packages/collaboration/src/client/admin-view.ts:174
- 证据：invite() 发送 `expiresAt: Date.now() + 7 * 86400000`。服务端 membership.ts:85 严格校验 `command.expiresAt > env.now && command.expiresAt <= env.now + 7 * 86400000`，env.now 是命令执行时刻的服务端时间。只要客户端时钟比服务端快任意时长（哪怕几秒），expiresAt 超上限，邀请命令被拒，报「邀请有效期必须在七天内」；重发邀请走同一路径同样失败，用户无法从错误信息里看出是时钟问题，只能改本机时间。失败场景：VM/手工调快时钟的机器、NTP 未同步的笔记本（快 1 分钟即触发），管理员每次创建/重发邀请都失败。
- 建议：客户端预留余量（如 7 天减几分钟），服务端校验维持不变（与同文件 major 条目同一修复）。

### [minor] identity 事件把 online 标志算进派发键，网络每次在线/离线翻转都会触发完整的 adoptIdentity 重跑 — rxdb-admin-template/packages/collaboration/src/client/session.ts:313
- 证据：refresh() 的状态串是 `${user.id}|${online?'online':'offline'}`，因此 online→offline 与 offline→online 都会派发 identity 事件；而 session.spec.ts:248 与类注释只把「联网重新确认身份（offline→online）」定为契约。平台层 SupabaseSession 在 reconnect 失败时会发 online:false 快照（supabase-session.ts:253），真实网络抖动就会触发。identity 事件在 controller.ts:1203 走 identityChanged → follow() → adoptIdentity()：离线分支重跑 coldRestore（重列账本、重解锁任务；缓存会话已过期时 demand 抛 'locked'，经 failure() 变成用户可见错误提示，每次翻转都弹）；在线分支重跑 tasks.login + reader.workspaces() 网络读。网络不稳定时形成无意义的重复重读与错误提示刷屏，且这个方向没有任何测试钉住。
- 建议：状态串只含身份本身，离线→在线确认单独处理（如 snapshot.online 上升沿）；补用例钉住「online 翻转不触发 adoptIdentity、offline→online 触发一次」的契约。

### [minor] 输入守卫会吞掉最后一次 change 事件，面板状态停在过期画面上 — rxdb-admin-template/packages/collaboration/src/client/mount.ts:214
- 证据：用户在编辑区之外的 input/select/textarea（如 PR 视图的评论框、筛选下拉）里输入时，`change` 处理器对每个控制器事件直接 return，跳过重绘。没有任何 blur / 输入结束的回补机制——`formDrafts.remember` 只存草稿不触发渲染，控制器状态一旦变化就不再自动重绘。失败场景：用户正在评论框里打字时收到撤权/锁定事件（`lockTeam` → `changed`），这次渲染被吞掉；用户继续打字并提交，动作先以 locked 错误失败、`failure` 再触发渲染才恢复。期间整个面板（顶栏、提示条、在线成员、分区页签）一直显示已失效的团队数据。若最后一次 change 发生在打字期间且之后不再有事件，界面将无限期停留在旧状态。
- 建议：在输入守卫路径做「脏标记 + blur/输入结束时补一次重绘」，或只抑制输入控件自身的重绘而不抑制整面板；补用例验证打字期间收到 changed 后 blur 能恢复渲染。

### [minor] switchContext 在守卫拒绝前就清掉 PR 选中态并切回工作区 — rxdb-admin-template/packages/collaboration/src/client/mount.ts:148
- 证据：`switchContext` 在 `await work()` 之前就执行 `prs.selected = null; prs.selectedRecord = null; view = 'workspace'`。`work()` 内部第一个动作是 `controller.selectWorkspace`/`openOffline` 的 `assertSaved`（编辑界面有未保存输入时抛 `unsaved`），被拦下后这些界面状态已经被改掉了。失败场景：用户开着任务、编辑界面有未保存输入，正在 PR 分区查看某个 PR，从团队切换下拉点另一个团队——切换被拦、只弹一条错误提示，但用户已在不知不觉中被拉回工作区分区、PR 选中态也丢了。失败路径不应修改任何界面上下文。
- 建议：清空选中态与切视图应放在守卫通过之后（如 `await work()` 成功后）；补用例断言 unsaved 拒绝后视图与选中态保持不变。

### [minor] 挂在 document.body 的 modal 在面板卸载时不会被移除 — rxdb-admin-template/packages/collaboration/src/client/elements.ts:492
- 证据：`modal()` 把 dialog 追加到 `document.body`（注释说明是为了面板整块重绘不冲掉它），但 `mountCollaboration` 的卸载函数（mount.ts:429-447）只移除事件监听、卸载编辑界面和控制器，对已打开的 dialog 不做任何清理，也没有登记机制。卸载不等于页面刷新。失败场景：SPA 路由把协作页换掉（例如会话失效跳到登录页）时，若「另存为新任务」「放弃草稿」或「接受团队邀请」对话框正开着，它会留在登录页上；其按钮闭包仍指向已 dispose 的控制器，点击后 `perform`/`render` 被 disposed 守卫拦下、控制器方法在已销毁状态上抛错，对话框变成卡在屏幕上的死控件。
- 建议：modal 创建时登记，卸载函数关闭并移除挂载期间创建的全部对话框；补用例断言卸载后 document.body 无残留 dialog。

### [minor] loaded 触发的重绘里 invalidate 无法重发请求，形成事件频率级的重读风暴 — rxdb-admin-template/packages/collaboration/src/client/content-cache.ts:38
- 证据：`peek` 对过期键在「无 pending、无失败记录」时立即发起重读；`fetchInto` 的成功回调先写值、再同步调 `loaded()`（控制器里是 `changed()`，同步触发整面板重绘），而 pending 要到 `settled` 微任务才清掉。因此加载完成触发的这一次重绘里，`invalidate` + `peek` 会因 pending 还在而无法发起新请求——键停留在过期且无在途请求的状态，读取方拿到 undefined（controller.prDetail 对「摘要里有 candidate、详情里没有」的落后投影正是 invalidate+peek 后返回 undefined），界面显示加载占位但没有任何请求在飞。设计文档只承诺失败路径防重试风暴（failures 集合），成功路径的重读没有节流；此后每一次渲染事件（Presence 同步、其它缓存加载完成、用户任何操作）都会对这个键再发一次请求，请求次数随事件频率线性放大且无上限，直到服务端投影追上。失败场景：团队页摘要指向新候选 X、详情投影尚未包含 X（代码注释明确承认该场景存在），PR 分区打开期间每个 change 事件都重发一次详情请求并整面板重绘。
- 建议：成功路径也做节流（如记录最近重读时间/在途标记，短窗口内重复 invalidate+peek 不重复发请求），或在 settled 之前允许立即重发（先清 pending 再 loaded）；补用例断言落后投影场景下请求次数有界。

### [minor] TaskLedger.list 对损坏的 localStorage 无任何防护：离线冷启动 coldRestore 与登出 lock 链路会整体报错且无自愈路径 — rxdb-admin-template/packages/collaboration/src/client/task-ledger.ts:79
- 证据：`list()` 直接 `JSON.parse(value) as TaskEntry[]`，不校验 JSON 合法性，也不校验解析结果是数组。localStorage 值可能因写入中断、手改、旧格式残留而损坏；类文档自己声明「账本里的每一项都能从团队库与服务端重新得到」，即数据可重建，损坏时本可安全丢弃。失败场景：`tasks.login(userId)` 里 `ledger.list(userId).filter(...)`（team-tasks.ts:123，实际是 coldRestore）解析到损坏值抛 SyntaxError，登录流程失败、离线任务列表不可用且无自愈路径；`ledger.lock`（登出时调用）同样经 `list(...).map` 抛错，登出中途中断。即使 JSON 合法但值是对象（非数组），后续 `list(...).find`/`.map` 也会抛 TypeError。同文件包的 `CollaborationController.pending()`（controller.ts:384-411）对 sessionStorage 损坏记录采取「清理并返回 null」的处理，这里的不一致说明是遗漏而非刻意选择。
- 建议：list() 加 try/catch 与 Array.isArray 形状校验，损坏时清理键并返回空账本（数据可重建）；与 pending() 模式对齐。

### [minor] mount.ts 的编排逻辑（448 行）没有专属单测 — rxdb-admin-template/packages/collaboration/src/client/mount.ts:209
- 证据：client 目录下没有 mount.spec.ts；history-view.spec.ts 只是注释提到与 mount 相同的重绘顺序，应用层 collaboration-page.spec 也只做浅层覆盖。本包最复杂的编排逻辑——syncEditor 的卸载/丢弃输入联动（`unsaved.close()` 返回值驱动 discardedInput 提示）、typing 守卫对渲染的抑制、restoreFocus 的选区恢复、pendingView 两个分支、卸载时的监听清理——没有任何直接断言，违反仓库「TDD：改动必须带测试」铁律。失败场景：本评审发现的 typing 守卫吞事件、switchContext 先清选中态等问题都是无单测的编排逻辑；任何一处回归（如卸载漏移除某个监听、discardedInput 不复位）都只能靠 e2e 兜底发现。
- 建议：至少为 syncEditor/discardedInput/卸载清理补齐 mount.spec.ts（见 major 条目）。

### [minor] 网络层失败（fetch reject）完全绕过重试循环，与类 TSDoc 的「命令入口暂时不可用自动重发」契约不符 — rxdb-admin-template/packages/collaboration/src/client/api.ts:63
- 证据：重试只以 HTTP 状态码为触发条件（retryableStatuses = 503/504/546），`await this.send(...)` 若因 fetch 本身 reject（连接被重置、断网瞬间、DNS 失败）抛出的 TypeError 会直接从 request() 冒出，一次都不重发。类 TSDoc 承诺「命令入口暂时不可用（冷启动失败、超时、连接池耗尽）时按 retryPolicy 用同一个请求自动重发」，且重发的是同一幂等键，服务端按回执去重，重发网络级失败是安全的；同时抛给调用方的是原始 TypeError（英文「Failed to fetch」），不是带稳定错误码的 CollaborationError。失败场景：弱网下用户提交命令，请求发出后连接被重置，fetch 立即 reject——本可安全重试的瞬时故障变成一次直接失败，用户看到无法翻译的原生错误文案（controller.executeCommand 的 catch 对非 CollaborationError 只保留 pending 记录，不重试、不翻译）。
- 建议：request() 捕获 fetch 拒绝，把网络级失败并入重试循环（同一 operationId 重发）；最终仍失败时包装为 CollaborationError('unavailable') 提供可翻译文案。

### [minor] fetch 没有 AbortSignal/客户端超时：请求挂起时永不失败、永不重试，busy 状态永久卡住 — rxdb-admin-template/packages/collaboration/src/client/api.ts:76
- 证据：fetch 调用不带 AbortSignal，也没有任何超时（整个 client 目录无 AbortController/timeout 机制）；重试只在收到 503/504/546 响应后才发生。类 TSDoc 声称「超时」会自动重发，但只有服务端产生的 504 网关超时算数——若代理或同源后端接受连接后不再响应（base 支持「同源路径」，应用自己的服务器未必有 wall-clock 上限），fetch 永不 settle，request() 永不返回、永不重试，mount 的 perform 的 finally 也走不到，aria-busy 与按钮禁用状态永久保持。失败场景：后端进程挂起（不关连接）时，用户点击的每个命令都无限期卡在忙碌态，页面刷新前无法再操作；Supabase Edge Function 直连场景靠平台硬超时最终给 504 才侥幸可恢复。
- 建议：同 major 条目（AbortSignal.timeout + 按 retryPolicy 重发 + 包装为 unavailable）。

### [minor] writeRecords 静默丢弃 entity 不在 order 里的记录，与 entityType「不属本应用按请求不合法拒绝」的契约矛盾 — rxdb-admin-template/packages/collaboration/src/client/team-database.ts:372
- 证据：`order.flatMap` 只遍历 order 里的实体，`records` 中 entity 名不在 order 里的记录被 filter 掉、无任何报错；若全部被滤掉，`instances.length` 为 0，saveMany 直接跳过，write() 以成功返回但什么都没写。同文件 entityType 的 TSDoc 明确「找不到说明记录不属于这个应用，按请求不合法拒绝」——实体未注册走 'invalid' 拒绝路径，而实体不在 order 里却静默丢弃，两条口径不一致，且违反项目「无 fallback 兜底」铁律；接口契约（writeRecords/TeamTasks.write 的 TSDoc）也没有记载丢弃行为。失败场景：当前调用方（readAnonymousRecords 过滤到清单实体 + importOrder 返回清单全部实体）保证覆盖，丢弃不可达；但一旦有调用方按记录集推导 order 的子集，或团队 schema 在读取与写入之间变更（旧实体被移除），相关记录被静默丢弃，导入界面报告成功而数据丢失，无任何诊断。
- 建议：检测到 records 含 order 之外的实体时抛 'invalid'（与 entityType 口径一致），不静默过滤；补用例断言未注册实体被拒绝。

### [minor] teamDatabaseName 的长度守卫按 UTF-16 码元计数，而底层限制是路径字节数：非 ASCII 前缀可绕过守卫后打开失败 — rxdb-admin-template/packages/collaboration/src/client/team-database.ts:160
- 证据：`demand(name.length <= teamDatabaseNameLimit && ...)` 用 `name.length`（UTF-16 码元数）判 41；同文件 TSDoc 自己写明限制的本源是 sqlite-wasm 的 `mxPathname` 64、日志路径上限约 63 字节（`<库名>@0_1.sqlite.db` + `-journal`），41 这个数字是按 ASCII「1 字符 = 1 字节」推出的预算。码元数与 UTF-8 字节数对非 ASCII 字符不等（中文每字 3 字节）；守卫按码元数放行的前缀，落成路径后字节数可远超 63。失败场景：应用把带中文（或任何非 ASCII）的本机库名前缀传给 teamDatabaseName——如 20 个汉字（60 字节）+ 1 分隔符 + 20 位散列 + 21 字节后缀 ≈ 102 字节——守卫通过，随后 rxdb.connect 时 sqlite3_open_v2 直接失败，用户只看到底层文件系统错误，与文档承诺的「前缀太长抛出 configuration」不符。
- 建议：守卫改用 TextEncoder 的 UTF-8 字节长度（或直接校验整个合成库名的字节预算）；补一条非 ASCII 前缀用例。

### [minor] auditEvents() 每次同步读取都无条件重建时间线数组（新引用 + O(n) 扫描） — rxdb-admin-template/packages/collaboration/src/client/audit-timeline.ts:31
- 证据：accept() 被 controller.ts 的同步 getter auditEvents()（controller.ts:775-781）在界面每次读取时调用：窗口与 total 完全没变时，也会先做一次 O(n) 的 findIndex 扫描，再执行 `[...this.loaded.slice(0, at), ...window]` 生成一个内容相同但引用全新的数组。审计时间线可以随「加载更早」增长到几百条，而任何 change 事件（Presence 抖动、任务重读、审计窗口重读）都会触发界面重绘并再读 auditEvents()，于是每次重绘都付出 O(n) 扫描 + 整数组复制；同时 events 的数组引用每次读取都变化，对按身份做比较的响应式 UI（如 useSyncExternalStore 的 getSnapshot 快照比较）是坑。
- 建议：在窗口尾部（最旧/最新事件 ID）与 total 都未变时直接返回缓存数组（记忆化）；补用例断言相同输入下引用稳定。

### [minor] SW 非 2xx 响应分支（不缓存但照常返回）没有任何测试覆盖 — rxdb-admin-template/packages/collaboration/src/client/collaboration-sw.spec.ts:111
- 证据：collaboration-sw.js:58 的 `if (response.ok) await cache.put(key, response.clone()); return response;` 有两个分支：响应 ok 才缓存，非 ok（500/404）不缓存但原样返回给页面。本 spec 的全部 fetch 用例只覆盖了「200 响应被缓存/返回」与「网络异常回退缓存」，没有用例断言非 ok 响应不被写入缓存且仍被返回——如果实现改成缓存错误页（把 500 页面写进外壳缓存，之后离线导航会拿到错误页），测试套件会全绿。同一路径上 caches.open 在 fetch 处理器里 reject（respondWith 的 Promise 直接抛给页面）也没有覆盖。
- 建议：补两条：fetch 返回 500 时 cache.put 未被调用且响应原样透传；caches.open 失败时 answer() 拒绝。

### [minor] 「Supabase 查询暂不可用」用例跑满 3.5s 真实退避，贴近默认 5s 超时，慢主机上有超时风险 — rxdb-admin-template/packages/collaboration/src/client/controller.spec.ts:1766
- 证据：该用例让 reader.team 永久拒绝 CollaborationError('unavailable')，sync() 因此走完 loadTeam 的完整重试循环（controller.ts:65 teamReadRetryPolicy，attempts=4，退避 500+1000+2000=3500ms 真实 setTimeout），加上 joined() 的 initialize/selectWorkspace/openTask/编辑开销，总耗时逼近 vitest 默认 testTimeout 5000ms（vitest.config.mts 未设置 testTimeout）。本地余量约 1s，但慢速 runner 或带覆盖率插桩时会以「超时」而不是「断言失败」挂掉，浪费排查时间。
- 建议：该用例改用假时钟（vi.useFakeTimers）跑退避，或为该用例单独提高 timeout。

### [minor] 合并提交消息可超长，违反本包自己强制执行的交换记录上限 — rxdb-admin-template/packages/collaboration/src/server/governance.ts:335
- 证据：mergeCommit() 生成 `message: \`Merge ${pr.title}\``，而 pr.title 经 input.ts 的 label 规则只限 ≤10000 字符（无单独标题上限），消息因此可达 10006 字符。本包对任何它接受的提交批次强制执行 `commit.message.length <= 10000`（commit.ts:68 assertProductRules），且 commit.ts 的契约注释明确「服务端收下的批次原样下发给别的设备时不会在形状上被拒」。失败场景：创建标题 10000 字符的 PR（label 规则放行）→ 合并 → 提交表内出现 message 长度 10006 的 merge 提交，违反 assertProductRules；当前仓库内平台 importCommits 不带长度校验所以暂不炸，属潜伏契约不一致——任何按本包规则重新严格校验该提交的路径（跨部署交换、未来客户端侧 parseCommits 校验、测试/导入脚手架）都会以 invalid 拒绝，共享分支历史从此无法被严格校验的消费方接受。
- 建议：把标题上限压到 9994（或对消息做截断），或在 mergeCommit 处对合成消息执行同款长度校验；补用例合并超长标题 PR 后重放 parseCommits 通过。

### [minor] 命令文本规则不拒 U+0000，含 NUL 的请求写入时事务失败变 500（invite.email 经 invitations insertRows 同机制触发） — rxdb-admin-template/packages/collaboration/src/server/input.ts:5
- 证据：text/label 规则只查类型与长度（≤10000），不拒绝 U+0000。同一包 records.ts:60,68 对记录字段值明确拒绝 \u0000 并注释「jsonb 存不下它，收下了要到写库时才失败」——说明该失败模式是团队已知并刻意在记录层防范的，但命令文本字段（pr.title/description、thread/reply/edit_comment 的 body、review/dismiss 的 reason、task.name、invite.email）没做同样防范。这些字段原样进入 auditDetails（engine.ts），随审计事件写进 admin_audit.details（jsonb），Postgres 的 jsonb 解析器拒绝 \u0000（22P05）；invite.email 不经过 auditDetails（被 auditExcluded 排除），它是在更早的 invitations insertRows 语句（同一 jsonb_to_recordset 机制）触发同样的 22P05，结局仍是 500。错误码 22P05 不被 availability.ts 归为可重试，整体事务回滚后原样抛出 → HTTP 500 而非干净 4xx invalid；且同一 operationId 重试永远同败（回执随事务回滚），客户端必须先改内容。
- 建议：text/label 规则统一拒绝 U+0000（与 records.ts 同款校验与词条），覆盖全部命令文本字段；补用例断言含 NUL 的 thread/task 命令返回 invalid 而非 500。

### [minor] 内存测试双的 save() 不是原子的：写回中途抛错时状态已部分变异，与 PostgreSQL 事务回滚语义不一致 — rxdb-admin-template/packages/collaboration/src/server/memory.testing.ts:423
- 证据：MemoryWorkspace.save() 把 WorkspaceChanges 逐段写回完整状态，members/invitations/policy/schema 等先写入，随后才执行 demand 校验（行 429 数据模式版本、行 436 任务头 'diverged'、行 442 共享头 'stale'）。任一 demand 抛错时，前面的写入已经落进 this.state，且行 436 的 state.tasks[taskId].head 在任务不存在时直接抛裸 TypeError 而非 CollaborationError。PostgreSQL 实现的写回在同一个事务里整体回滚；内存双没有回滚机制，与 run() 的 TSDoc「失败时状态与存储保持原样」的承诺只在引擎失败（save 未调用）时成立，save 内部失败不成立。失败场景：单线程测试里 load 与 save 之间状态不会变，demand 目前实际不可达（可达性低）——一旦引擎回归产生了与加载态不一致的 diff（正是这些 demand 要防的），内存用例会以裸 TypeError + 半变异的工作区收场，而不是像 PG 集成测试那样干净失败，给 parity 排障造成误导。
- 建议：先做全部校验再统一写回（或 demand 失败时保留异常但把写回挪到最后）；对 436 行缺失任务补 CollaborationError 而非裸 TypeError。

### [minor] 最后管理员守护把已停用成员存储的 manage 权限算进去，该成员的权限被永久卡住 — rxdb-admin-template/packages/collaboration/src/server/membership.ts:35
- 证据：守护条件 `managers.length > 1 || !member.permissions.includes('manage') || (command.active && command.permissions.includes('manage'))` 中 `managers` 只统计 active 成员，但第二个分支看的是成员存储的 permissions，不看其 active 状态。管理员可以先停用一名共同管理员但保留其 manage 权限——`{ active: false, permissions: ['read','manage'] }` 通过第 32 行的 `!command.active` 分支，也通过当时的守护（彼时 active 管理员有 2 名）。此后若只剩自己一名 active 管理员，再对这名已停用成员做任何「去掉 manage」的修改（降级为 ['read']，或以只读权限重新激活）都会被三路同时拒绝，报 'state' 不能移除最后一名管理员——而实际操作并没有移除任何 active 管理员。失败场景：A、B 都是管理员，A 把 B 停用且保留 manage；之后 A 想清理 B 的 manage 或只读重新激活 B，只能先把 B 以含 manage 的方式重新激活、或再招一名管理员才能解开。
- 建议：第二个分支按有效状态判断，如 `!(member.active && member.permissions.includes('manage'))`；补用例覆盖「停用保留 manage 后再降级/只读激活」场景。

### [minor] wrongInvitee 用例只断言状态码 ≥400，未钉死错误码，accept_invite 回归成 500 也会假绿 — rxdb-admin-template/packages/collaboration/src/server/contract.integration.spec.ts:425
- 证据：`expect(Number(results['wrongInvitee'][0])).toBeGreaterThanOrEqual(400)`，且从不检查 `results['wrongInvitee'][1]`（error 字段）。同一用例里其余 8 个场景（missingToken/forgedSignature/expired/serviceRoleToken/outsider/readOnlyMember/otherTeam/foreignOrigin）都钉死了精确的 [status, error] 对，唯独 wrongInvitee 放宽（所在用例为「权限拒绝：缺令牌、伪造或过期令牌…」第 373 行；「按撤权后的成员关系一律拒绝」是第 272 行另一用例的标题）。≥400 把 500（内部错误）也纳入通过集，与用例注释意图脱节；该结果还写入 outcomes 供两入口逐项对比，两个入口同时回归为 500 时对比仍然「一致」。
- 建议：改为断言 [403, 'forbidden']（至少断言 error 值），与同用例其它场景口径一致。

### [minor] ADMIN_API_PORT 未经校验直接 Number()：空串→0→随机端口，非数字→NaN→listen 抛 RangeError 崩溃 — rxdb-admin-template/packages/collaboration/src/server/main.ts:6
- 证据：`server.listen(Number(process.env['ADMIN_API_PORT'] ?? 8088), ...)` 中 `??` 只挡 undefined/null，不挡空串，也不做格式校验。`Number('') === 0`，端口 0 让 Node 绑定随机临时端口——服务「启动成功」但监听在不可预测的端口上，启动日志只打印规则摘要不打印实际端口，调用方与健康检查全部落空；`Number('abc')` 得 NaN，listen 直接抛 TypeError 崩溃。同一代码库里其他配置面（如 audit-archive.ts 的 auditArchivePolicy）对空串与非法值都有严格的 configuration 错误（空串视为未给、非法值带变量名报错），入口端口是唯一绕过校验的配置。失败场景：部署模板里 ADMIN_API_PORT 留空字符串（compose 常见写法），容器健康检查打 8088 失败而容器不退，实际在随机端口服务；或运维误写非数字，进程以原始堆栈退出而非约定的 configuration 错误。
- 建议：用 required()/校验逻辑把空串视为未给、非法值报带变量名的 configuration 错误（与 audit-archive.ts 口径一致），并在启动日志打印实际监听端口。

### [minor] databaseProbe 丢弃 AbortSignal 且查询无 statement_timeout，挂起查询占用主连接池直至自行出错 — rxdb-admin-template/packages/collaboration/src/server/health.ts:108
- 证据：`measure`（health.ts:65-83）超时后 `controller.abort(timedOut())` 并报告 timeout，但 `databaseProbe` 返回的闭包不接收 `HealthProbe` 签名里的 signal（`return async () => { await pool.query(...) }` 直接丢弃），而 pg 的 query API 不支持 AbortSignal，该查询也无法被取消；同时这条查询不经 repository 的 `transaction()` 包装（statement_timeout 在那里用 SET LOCAL 设置，repository.ts:36），裸 `pool.query` 没有任何服务端时限。更关键的是 `collaborationRuntime`（runtime.ts:127）把探针接在与命令处理共用的同一个连接池上（edge 入口 max=3、node 入口 max=10），且 `idleTimeoutMillis` 只回收空闲连接、不作用于忙连接。失败场景：数据库变慢（如查询耗时 60 秒）或网络黑洞（TCP 不重置）时，每次 /health 轮询（uptime 监控通常 10～30 秒一次）都会在池里留下一个挂起查询；edge worker 三个轮询后连接池耗尽，本可成功（数据库只是慢而非不可用）的命令请求也全部以「连接池耗尽」503 告终，健康检查把部分降级放大成整体不可用。Auth 探针经 fetch 传了 signal、超时确实中止，二者不对称也佐证这是数据库探针的遗漏。
- 建议：databaseProbe 用 statement_timeout（SET LOCAL 或独立短超时连接）使查询有界，或把探针移到独立的小连接池；超时语义与 authProbe 对齐。

### [minor] collaborationServer TSDoc 写「10 秒 / 60 秒」，实际 requestTimeout 是 120 秒 — rxdb-admin-template/packages/collaboration/src/server/http.ts:20
- 证据：`collaborationServer` 的 TSDoc（第 20 行）声称服务器「已收紧请求头与整个请求的接收时限（10 秒 / 60 秒）」。实际实现 `requestLimits`（第 14 行）为 `headersTimeout: 10_000, requestTimeout: 120_000`，即 120 秒；同文件模块级注释（第 10 行）也明确写「收紧为 10 秒 / 120 秒，……120 秒对应 4 MiB 请求上限下约 35 KB/s 的最低上行速率」。失败场景：运维或后续维护者按函数文档理解慢速客户端防护时限，会误判该入口的最低上行速率（60 秒对应约 70 KB/s，与真实配置差一倍），或在排查慢速连接超时问题时按错误数值对表。
- 建议：把 TSDoc 的 60 秒改为 120 秒，与实现、模块注释、http.spec.ts:249 断言对齐。

### [minor] candidate 命令的 resolutions（可达 ~4 MiB）整包进入审计事件与回执指纹 — rxdb-admin-template/packages/collaboration/src/server/engine.ts:202
- 证据：`auditDetails` 只排除 tokenHash/email/commits/schema，`candidate` 命令的整个 `resolutions` 数组被原样复制进审计事件 `details`，写入 `admin_audit` 并随审计摘要（最近 50 条）与分页发给每个可读成员；`requestFingerprint` 对 candidate 用 `canonical(command)`，resolutions 也进入回执指纹列。`input.ts` 的 `resolution` 规则对 `value` 字段完全不做校验（只允许 key/choice/value 三个键，key 与 choice 有规则），`list(resolution, 10000)` 允许 10000 条，总量只被 4 MiB 请求体上限约束——这与本函数注释声明的审计有界设计（「审计因此不随单次合并的改动量增长」）不一致，审计排除清单漏掉了最大的剩余字段。失败场景：有 edit 权限的成员反复提交携带接近 4 MiB resolutions 的 candidate 命令，每次都在 admin_audit 追加一条数 MB 的事件（30 天回执期内指纹列同样放大），团队页审计摘要与审计分页对所有成员的响应体积被放大到数百 MB 量级，同时抬高审计归档与数据库存储成本。
- 建议：同 major 条目（审计 details 不收录 resolutions 全文、只记条数与 PR 标识；预算测试补大 candidate 用例）。

### [minor] JWKS 刷新中 response.json()/importKey 抛错走 500，失败刷新不节流且无超时 — rxdb-admin-template/packages/collaboration/src/server/identity.ts:208
- 证据：`KeySet.load()` 只对 `fetch` 调用做了 `.catch(() => throw unavailable())`；`await response.json()`（第 208 行）与循环里的 `await crypto.subtle.importKey(...)`（第 215 行）没有任何守卫。(1) 按本模块契约，JWKS「取失败按服务暂不可用处理」，但上游返回 200 且 JSON 非法（如代理错误页）时 SyntaxError 是非 CollaborationError，经 handler 归为 500 internal 且不带 Retry-After，客户端「只有 503 才是明确可重试」的语义失效；(2) 单个 JWK 条目畸形（如 n/e 不是合法 base64url）会让 importKey 拒绝，整个 load 中断——`this.keys = keys` 与 `this.fetchedAt = this.now()`（第 218-219 行）都不执行，且 `find()`（第 192 行）只在 `fetchedAt !== undefined` 且超过 30 秒时才节流，因此冷启动期间 JWKS 不可用或返回坏数据时，每个带未缓存 kid 的请求都会重新发起一次 JWKS 请求（`refetchInterval` 的防伪造 kid 节流注释在首次成功之前不成立）；此外该 fetch 没有 AbortSignal 超时，端点挂起时每个请求都会被拖住。失败场景：密钥轮换后上游 JWKS 短暂返回损坏 JSON，或新 kid 对应的 JWK 条目畸形，全部登录请求在这段时间返回 500 而非 503 可重试错误，且每次都重取 JWKS 放大上游压力。
- 建议：response.json() 与 importKey 的异常统一转 CollaborationError('unavailable')（可选跳过畸形条目而非整体中断）；给 fetch 加超时（与 authProbe/httpReporter 的 AbortController 先例一致）；失败也记录 fetchedAt 以启用节流。

### [minor] 全部非 ok 4xx 一律按「令牌被拒」处理，429/400 等瞬时错误被误判为会话失效 — rxdb-admin-template/packages/collaboration/src/server/auth.ts:28
- 证据：`if (!response.ok) return { data: { user: null }, error: { status: response.status } }` 把所有非 2xx 非 5xx（包括 429 限流、400、代理返回的 404）都当作用户级令牌拒绝。调用方 `Identities.confirm`（identity.ts:257-264）对任何 truthy `error` 一律 `demand(..., 'unauthenticated', '会话已失效，请重新登录')`，客户端按契约走退出登录/放弃邀请流程。429/400 并不表示令牌无效，会话本身是好的，把瞬时性请求错误与账号失效混为一谈。失败场景：接受邀请期间 GoTrue 或中间代理对 `/auth/v1/user` 限流（429）时，用户收到「会话已失效」并被要求重新登录，错误提示与实际原因不符，邀请流程被无谓打断。TSDoc 明示了「4xx→user:null」这一设计，但该设计把 4xx 整体等同于令牌被拒，边界过宽。
- 建议：对 429（及可识别的瞬时 4xx）转 CollaborationError('unavailable') 可重试，仅 401/403 类按令牌被拒处理；TSDoc 同步更新边界说明。

### [minor] 2xx 响应体不是合法 JSON 时 response.json() 抛出的原生错误穿透 getUser 的错误契约 — rxdb-admin-template/packages/collaboration/src/server/auth.ts:29
- 证据：`const user = (await response.json()) as AuthUser` 没有任何保护，2xx 但响应体非法 JSON（网关错误页、重定向落地页、GoTrue 异常输出）时抛出原生 SyntaxError。模块 TSDoc 与 AuthLookup 契约只承诺两类错误：4xx→user:null、网络/5xx→CollaborationError('unavailable')，客户端只对 'unavailable' 按原请求重试。原生错误不是 CollaborationError，handler.ts:69-70 把它映射成 500 'internal'（且消息不含错误码），客户端按契约不会按原请求重试，接受邀请的操作以内部错误告终而不是可重试的暂时不可用。失败场景：Auth 前置代理对 `/auth/v1/user` 返回 200 + HTML 错误页时，邀请接受得到 500 而非重试指令。identity.ts KeySet.load（208 行）也有同样的未保护 json() 写法，属代码库既有模式。
- 建议：response.json() 加 try/catch，解析失败转 CollaborationError('unavailable')；与 identity.ts 的同类修复一起做，补用例（200 + HTML 错误页）。

### [minor] publish() 与 advanceShared() 在版本行/共享投影行缺失时静默空转，不报错也不广播 — rxdb-admin-template/packages/collaboration/src/server/pg-workspace.ts:452
- 证据：publish() 的 CTE `UPDATE public.admin_workspace_versions ... RETURNING revision` 在版本行缺失时影响 0 行，`SELECT ... FROM version` 随之产出 0 行——admin_private.broadcast() 根本不会被调用，修订号也不加一，整个语句无任何错误地结束；advanceShared()（584-587 行）里 `UPDATE public.admin_shared SET head = $3` 同样 0 行静默。同一文件里 governance() 对缺失的 schema/head/root 行、sharedRef() 对缺失的共享引用都按内部错误抛出（项目铁律「无 fallback 兜底」），这两处却是无声兜底，行为不一致。失败场景：版本行被手工删除或初始化事务被部分执行（FK 只挂 workspaces 行）后，每条改变状态的命令照常提交业务行，但客户端永远收不到失效通知、版本号也不前进——而客户端正是靠修订号跳号检测漏通知并整页重读（见 model.ts WorkspaceSummary 的注释），UI 会无限期停留在旧数据且无任何服务端告警。正常路径版本行由 repository.create() 在初始化时写入，触发条件为数据损坏。
- 建议：publish()/advanceShared() 对 0 行影响检测后抛内部错误（与 governance()/sharedRef() 口径一致）；补集成用例断言版本行缺失时命令报错而非静默成功。

### [minor] pgReadSource 违反 ReadSource 错误契约：原始 pg 错误不映射为 CollaborationError — rxdb-admin-template/packages/collaboration/src/server/pg-read.ts:17
- 证据：pgReadSource.read() 把连接失败、权限不足、语句错误等原始 pg DatabaseError 直接向外抛，不做任何映射；而 ReadSource 接口的契约（read-source.ts 第 17-18 行）写明「读取失败时抛出 unauthenticated（会话失效）或 unavailable（服务暂不可用，可稍后重试）」，生产用的 supabaseReadSource 也经 readFailure() 按状态码与 PGRST 错误码映射成这两个 CollaborationError。同一个 ReadSource 抽象的两个实现错误语义不一致，按错误码做重试或会话失效处理的调用方在直连实现下会拿到原始错误（如 'ECONNREFUSED'、SQLSTATE），既不是可重试的契约错误也带不出 Retry-After 决策依据。失败场景：容量基准或集成测试跑在临时库上时，连接池耗尽/语句超时直接以原始 pg 错误冒泡，区别于浏览器路径同一故障返回的 503 可重试错误，跨源切换调用方需要两套错误处理。该源用于集成测试与容量基准（注释自述），影响面有限。
- 建议：pgReadSource.read() 复用 readFailure()（或等价映射）把 pg 错误归类为 unavailable/unauthenticated，与 supabaseReadSource 口径一致。

### [minor] historyPage 不校验 before 是否在分支上，离分支游标静默返回无关提交 — rxdb-admin-template/packages/collaboration/src/derive.ts:326
- 证据：historyPage 对 query.before 只验证提交存在（source.commits 命中即过），随后 from = cursor.parentIds[0]，沿第一父读到 until 或走到根；SQL 侧 admin_commit_history（supabase/migrations/202611180002_exchange_commits.sql）的递归只以 c.id IS DISTINCT FROM p_until 为停止条件，链上不经过 p_until 就一路走到根，且不报告「未到达 until」。before 不是该分支上的提交时（例如传入共享分支或另一个任务的提交 ID，或任务 base 的祖先提交），返回页装的是其它任务与共享分支的提交，冒充本分支历史，违反 HistoryQuery 的契约。失败场景：客户端切分支时复用了另一分支的 nextBefore，或对 history 接口传 before=任务 base 提交 ID（其第一父链背向 base，永不经过 until），得到从 base 之前一路到根的一段共享历史被当作该任务的历史展示，且无任何报错。所有提交元数据成员本就可经 admin_commit_exchange 读到，无越权影响，但返回内容错误且静默。reader.spec 与 engine 测试未覆盖非法 before 路径。
- 建议：derive 层先做 source.path(before, until).reached 校验（或在结果上核对终止位置），未到达 until 时抛清晰错误；补非法 before 用例。

### [minor] 唯一性比较用落库原始形态，布尔/日期取值经解码后校验，两种等价形态绕过唯一检查 — rxdb-admin-template/packages/collaboration/src/checks.ts:145
- 证据：`comparable()` 对布尔取值先经 `decodeBoolean()`（0→false、1→true）解码校验，对日期先经 `decodeDate()`（接受任何 `YYYY-MM-DD` 开头的合法日期串，含 `'2024-01-01T00:00:00.000Z'`），两者都通过即参与唯一性比较；但比较用的键 `uniqueKey()`（schema.ts:88-90）对取值做原始 `canonical()` 规范化：`canonical(0)`="0" 与 `canonical(false)`="false" 不同，`'2024-01-01'` 与 `'2024-01-01T00:00:00.000Z'` 也不同。解码逻辑的存在正是为了统一不同后端的落库形态（decodeBoolean 的文档明确说 sqlite-wasm 写 0/1、JSON 客户端写 true/false），但唯一性检查却按原始形态比较，与「按解码后的语义取值判重」不一致；服务端键索引 `recordKeys()`（schema.ts:262-263）同样用原始 canonical，所以两侧一致地漏判，不是各自漂移。失败场景：设备 A（sqlite-wasm）合并记录 a 带唯一布尔字段 `flag: 0`，设备 B（JSON 客户端）合并记录 b 带 `flag: false`——两者都通过 `valueRule`，键不同，`checkRecords`/`checkMerged` 均不报「取值必须唯一」，语义重复的两个值进入共享分支；下游导入实体时平台会把 1/true/'1'/'true' 一律归一为 true，此时才在实体层撞上唯一冲突，而数据已进入共享历史。日期同理。
- 建议：与 major checks.ts:176 同修：uniqueKey/recordKeys/possibleKeys 对布尔与日期取值先解码归一再取键；补跨形态唯一字段碰撞用例。

### [minor] 清单命名空间未按 isIdentifier 校验，与实体/字段的校验口径不一致 — rxdb-admin-template/packages/collaboration/src/schema.ts:168
- 证据：`parseSchemaManifest()` 的文档自称对不可信输入严格解析，`entityModel()` 对实体名、系统字段名、记录字段名都执行 `isIdentifier()`（schema.ts:139-152），但实体的 `namespace` 直接取自平台 `parseEntityFieldsDescriptor()` 的结果原样存储（schema.ts:168），而平台侧只做 `requireString`（packages/rxdb/src/entity/entity-field.utils.ts），不校验字符集；`schemaModel()` 里命名空间只做关系目标与声明一致的相等性比对。包的统一契约是「实体名、命名空间与字段名的字符集」（records.ts:37-41），命令与变更单元里的命名空间全都按 `isIdentifier` 校验（`assertUnits`），唯独清单自己的命名空间漏检。失败场景：管理员经 `schema` 命令（或初始化文件）登记一份 namespace 为非法标识（如含斜杠或空格的字符串）的清单——`parseSchemaManifest` 通过；此后所有客户端上传的变更在 `assertChangesFit()` 的 `entity.namespace === change.namespace` 比对下全部以「实体不受支持」被拒，服务端合成合并提交时 `diffRecords(..., namespaceOf(state.schema))` 会把非法命名空间写进下发的交换记录，客户端导入路径的 `assertUnits()` 会拒绝导入——整个团队的同步被静默打断，且错误信息只显示「实体不受支持」，难以定位。
- 建议：schema.ts:168 对 namespace 执行与实体名同款 isIdentifier() 校验（报带实体名的清晰词条）；补用例登记非法命名空间清单被拒。

### [minor] 数据库就绪重试 90 次后静默放弃，不抛错，失败信号出现在无关位置 — rxdb-admin-template/packages/collaboration/scripts/workspace-growth-benchmark.mjs:253
- 证据：for 循环 90 次 × 500ms 全部失败后直接落出循环，继续执行 installRealtime 与 applyMigrations。真正的失败原因是「数据库从未就绪」，但用户看到的是随后对死连接执行 installRealtime 时的 connection refused 报错，与真实原因相距很远。失败场景：Docker 起容器后 Postgres 初始化超过 45 秒（慢主机 / 首次拉取镜像后 OOM），基准脚本报出与数据库就绪无关的连接错误，排查方向被误导。同块内的 edge-resource-benchmark.mjs:147 在 120 次后 `throw error`，本脚本缺失等价逻辑，两脚本行为不一致。
- 建议：循环耗尽后 throw 明确错误（如「数据库 45 秒内未就绪」），与 edge-resource-benchmark.mjs 行为对齐。

### [minor] pg.Pool 未挂 'error' 监听，空闲连接断开会以未捕获异常崩掉整个基准进程 — rxdb-admin-template/packages/collaboration/scripts/workspace-growth-benchmark.mjs:245
- 证据：`new pg.Pool({...})` 创建后没有任何 `.on('error', ...)` 监听；edge-resource-benchmark.mjs:141 的 `owner` Pool 同样没有。pg 的连接池在后端断开空闲连接（容器重启、Docker Desktop 暂停、后端 OOM）时向池对象 emit 'error' 事件；EventEmitter 无监听器时该事件成为未捕获异常，进程直接崩溃，且基准结果（多轮测量、BENCH_OUT 报告）全部丢失。失败场景：长基准运行中途 Postgres 容器被 Docker Desktop 回收内存杀掉，正在等待下一轮测量的进程无任何清理地崩溃。同一分块内 browser-server.mjs:175 与 deployed-fixtures.mjs:39 都显式挂了该监听（『Idle database connection closed』），说明这是本仓库的既定防御写法，两个基准脚本漏掉了。
- 建议：两个基准脚本的 Pool 都补 .on('error', ...) 监听（记录并继续/优雅退出），与 browser-server.mjs 写法一致。

### [minor] startDatabase 中途失败时，已起动的 DB 容器与 docker 网络泄漏且无清理 — rxdb-admin-template/packages/collaboration/scripts/edge-resource-benchmark.mjs:345
- 证据：`startDatabase(network)` 在 try 内、而容器的清理函数（`docker rm -f`）要等它成功返回后才注册进 cleanups；若 `docker run` 已成功但 installRealtime / applyMigrations / servicePasswordStatement 抛错，cleanups 里只有 `network rm`。容器仍挂在 network 上，`network rm` 必然失败并被 `cleanup().catch(() => undefined)` 吞掉，结果是 `--rm` 容器（无人 stop 它就一直跑）与专用 docker network 双双留在宿主机上，每次失败运行泄漏一对资源。失败场景：迁移 SQL 出错或镜像内 installRealtime 失败时，本机累积 `admin-edge-bench-db-*` 常驻容器与 `admin-edge-bench-*` 网络，后续运行的随机端口/网络名不断增长。workspace-growth-benchmark.mjs:523 同病：`const { container, pool } = await startDatabase()` 在 try 之前，installRealtime / applyMigrations 失败时容器（及宿主端口映射）永久泄漏。
- 建议：startDatabase 内部在 docker run 成功后立即注册容器清理（成功路径再注销），或返回对象上挂 cleanup 闭包由外层 finally 调用；两个脚本同改。

### [minor] admin_commit_exchange 不校验 p_limit，NULL 时返回空页却声称 more=true — rxdb-admin-template/supabase/migrations/202611180002_exchange_commits.sql:233
- 证据：函数自述「每页最多 p_limit 个提交（1～100）」，但 page CTE 里 `least(p_limit, 100)` 对 NULL 返回 NULL，`greatest(1, NULL)` 也是 NULL，`through_group <= greatest(..., min(through_group))` 因此对任何行都为假：当存在新提交时结果恒为 `{head, more: true, commits: []}`（more 的分子 count(numbered) > 0，分母为空）。本文件同批的 admin_audit_page 显式拒绝 NULL/<1/>101（ERRCODE 22023），exchange 却没有同等的入口校验，客户端一旦以错误参数调用（bug 或探针），按 more 循环翻页会拿到空页却永远 more=true，陷入死循环拉取。0 与负数则被静默夹成第一组，也不报错。
- 建议：在函数开头拒绝 NULL 与越界值，与 audit_page 口径一致（同款 22023）；补 p_limit 非法的用例。

### [minor] admin_shared_records 在 p_record_ids 为 NULL（首载/每次共享头变化的全量刷新路径，controller.ts:145）时把 shared_records 全表聚合成单个 jsonb，无分页或上限 — rxdb-admin-template/supabase/migrations/202611170004_supabase_native.sql:109
- 证据：p_record_ids 为 NULL（新设备首次进入空间、bootstrap 载入的默认路径）时，函数把 shared_records 全表聚合成一个 jsonb 值一次返回，没有分页或上限。契约 C10 允许单次合并 10000 条记录、空间版本只增不删（表虽非严格只增——引擎会删除被移除记录，pg-store.ts:241-244——但无总量上限），共享记录总量可远超单响应合理体积；每个新设备/新副本的首次载入都要重算并传输整表快照，且 SECURITY DEFINER 函数在数据库侧整表扫描加序列化，与同迁移内分页化的 admin_commit_exchange（1～100 每页）形成对照。失败场景：记录数上万后首次载入响应体积与内存占用线性膨胀，移动端或弱网设备载入超时。v1 或为有意设计，但未见任何上限或分页参数。
- 建议：为 NULL 路径加分页参数或按需拉取（如按版本/keyset 分批），或在契约中明确该路径的规模上限；需结合产品对首载体积的预期定方案（不确定处需人工确认）。

### [minor] importOrder 文档称自引用实体放在最后，代码却把纯自引用实体放进第 0 轮第一批（真正排到最后的是互环实体） — rxdb-admin-template/packages/collaboration/src/client/import-anonymous.ts:70
- 证据：TSDoc（第 69-70 行）声明「关联成环的实体（例如自引用）放在最后，按清单顺序」，但 targets()（第 77 行）显式排除 `field.target === entity.entity`，自引用实体因此没有任何未满足的前置目标，在第 0 轮就被 ready 选中、放进第一批写入。文档与实现直接矛盾——纯自引用的实体实际排在最前，而不是最后；且文档承诺的「外键指向的记录先写」在自引用实体内部根本无法成立（同一实体内的行按读取顺序写入，不按引用拓扑）。失败场景：读者按文档预期自引用实体最后写入（例如调试导入顺序或后续实现插入时的 FK 校验时），实际行为相反；若未来在 saveMany 路径上增加 FK 存在性校验，自引用实体先写反而加大违反概率。
- 建议：修正 TSDoc 为精确语义（「自引用实体第 0 轮即被选中、绝不落在最后一批；互环实体按清单顺序排最后」），或调整实现让纯自引用实体也进入最后一批，使文档与实现一致。

### [minor] 通知点击「定位到讨论线程」在 PR 详情未加载时静默失效 — rxdb-admin-template/packages/collaboration/src/client/notifications-view.ts:62
- 证据：openNotice（mount.ts:359）设置 prs.focusThread 后，mount 的 render()（mount.ts:274-277）在渲染结束时一次性消费它：`querySelector('#thread-...')?.scrollIntoView(...)` 然后无条件清空 focusThread。而讨论页签里的线程盒子要等 controller.prDetail 异步加载完成、触发 changed 二次渲染后才出现在 DOM 里（pr-view.ts:240-243 未命中时只渲染 loading）。focusThread 只被消费一次，滚动发生在 #thread-... 元素还不存在的首次渲染上，静默跳过；详情加载完成后的重渲染时 focusThread 已为 null，永远不会再滚动。失败场景：用户点开一条关于新讨论线程的通知（最常见场景，且该 PR 的详情缓存已被对应信号失效），页面切到讨论页签但不定位到线程；只有该线程已存在于过期缓存详情里时滚动才生效。notifications-view 的 TSDoc（第 11 行「有讨论线程时打开讨论并定位到它」）承诺的功能实际不保证。
- 建议：focusThread 在目标元素出现后再消费（元素不存在则保留、待详情加载完成的重渲染再消费，或按「尝试次数/超时」放弃）；补用例断言详情未加载时点通知最终仍滚动到位。

### [minor] 通知指向 PR 窗口外的 PR 时，标题退化为裸 UUID，点击落入空白面板且不触发任何加载 — rxdb-admin-template/packages/collaboration/src/client/notifications-view.ts:30
- 证据：通知行用 `data.prs.find(item => item.id === notice.prId)` 取 PR，找不到时标题显示裸 prId（第 41 行 `pr?.title ?? notice.prId`）；点击后 openNotice 调 prs.show(prId)，而 PullRequestView.view()（pr-view.ts:106）在快照 PR 列表里找不到该 PR 时只渲染「选择一个数据 PR 查看详情」空态。通知窗口与 PR 窗口是独立分页的（teamWindowSize=50，reader.ts:242/249 分开取），reader.team（reader.ts:252）只回填「PR 的来源任务」，不回填「通知引用的 PR」；加载更早的通知（loadEarlierNotices 只扩大 notices 窗口）或一条关于较旧 PR 的新通知，都会让 prId 不在 data.prs 里。失败场景：用户点「加载更早的通知」后点一条旧 PR 的通知——通知被标为已读（read_notice 已执行，实际仍留在通知列表带「已读」标记），但界面切到 PR 分区后是空面板，用户失去该 PR 的上下文，只能靠记住裸 UUID 再手动翻更早的 PR 找回。
- 建议：openNotice 对窗口外 PR 定向加载（如单条拉取该 PR 并扩大窗口/直接选中渲染），或标题至少显示短 ID 与占位说明；补窗口外 PR 通知用例。

### [minor] importLimit 只在预览弹层里检查，controller.importRecords 本身不设防 — rxdb-admin-template/packages/collaboration/src/client/import-anonymous.ts:66
- 证据：importLimit（=maxChanges=10000）的唯一执行点是 workspace-view.ts 的 importPreview 弹层（第 158/176 行：超限仅禁用「确认复制到新任务」按钮）；controller.importRecords（controller.ts:581-588）与 TeamTasks.write、writeRecords（team-database.ts:368）都没有任何条数校验。importLimit 的 TSDoc 明说上限是为了「不留下一份同步不上去的工作树」——服务端在提交时按 assertUnits（commit.ts:75）拒绝超过 10000 项变更的提交。校验只存在于一个 UI 入口，controller 公开方法本身不设防。失败场景：宿主应用绕过预览弹层直接调用 controller.importRecords（或未来新增的导入入口忘了复刻弹层检查），超限记录写入工作树，同步时服务端拒绝、留下一份无法同步的草稿，正是文档声称要避免的结局。
- 建议：controller.importRecords 内部执行同款条数校验（超限抛词条错误），UI 弹层只做体验层提示；补绕过弹层的用例。

### [minor] 新评论表单与审核理由输入没有 formKey，重绘会清掉未提交内容（与能恢复的回复框不对称） — rxdb-admin-template/packages/collaboration/src/client/pr-view.ts:1003
- 证据：FormDrafts.remember（form-drafts.ts:24）对没有 `dataset.formKey` 的控件直接 return，不记录取值；pr-view 里相邻的回复框（第 941 行）、评论编辑框（第 883 行）、冲突处理选择（第 577-578 行）都带 formKey 并在重绘后恢复，但「发表评论」表单的正文 textarea（第 1003 行）、记录标识/字段名/提及成员三个输入（第 1004-1007 行）以及「审核与合并」区的理由输入（第 718 行）都没有 formKey。协作面板在 controller.changed 时整块重建 DOM——成员上下线（presence 更新）、详情/内容异步加载完成、收到信号都会触发重绘。打字期间的重绘被 mount.ts 的打字守卫跳过，丢失主要发生在 busy 窗口、焦点移出控件之后，或页内自触发重绘（切页签/筛选/任意按钮）时。失败场景：用户正在输入一条长评论或审核理由，恰好有成员上线/离线或某处内容加载完成触发重绘，输入内容整体丢失；旁边的回复框却能恢复，同一页面的行为不对称。
- 建议：为这五处控件补上唯一 formKey（参照 941/883 行的构造方式），让 FormDrafts 统一接管草稿恢复。

### [minor] recordPicker 每次渲染展开目标版本的全部共享记录生成 select 选项；presence 变化即重建上万个 option — rxdb-admin-template/packages/collaboration/src/client/pr-view.ts:642
- 证据：recordPicker 用 `{ ...target, ...content.records }` 把目标版本的完整共享记录集展开，再为每一条生成一个 <option>（第 642-653 行），「检查」与「数据变更」两个页签每次渲染都会重建；而 PR 视图在任何 controller.changed（包括 onPresence 的成员进出、内容加载完成、信号）后整块重绘。选项数量等于共享记录总量，importLimit=10000 表明团队数据可以达到万条规模——每次 presence 变化都会重新创建上万个 option 节点（纯连接抖动已被 presenceKey 去重挡住），这是明显的重复全量重算热点。失败场景：大团队（共享记录上万条）里成员频繁上线/离线，或用户在看 PR 详情时其他内容异步加载完成，页面每次重绘都卡顿在 select 的构建上。实际影响取决于团队数据规模。
- 建议：recordPicker 结果做记忆化（依赖 target/records 引用变化才重建），或改为按需渲染（如搜索型下拉/懒加载选项）；补一条大数据量下的构建次数断言。

### [minor] serializeValue 的非 JSON 值与非法数字拒绝分支没有测试覆盖 — rxdb-admin-template/packages/collaboration/src/client/import-anonymous.spec.ts:44
- 证据：spec 覆盖了 Date 序列化（第 44-50 行）与非法 Date 报错（第 52-59 行），但 serializeValue（import-anonymous.ts:53-58）还有两条 demand 拒绝分支完全没测：非 JSON 原生类型的值（对象/数组/undefined 之外的类型 →「字段值格式错误」）和非有限数字（NaN/Infinity →「数字必须有限」）。匿名库是任意的用户本机数据，字段里出现对象值（如实体字段在旧版 app 里存过嵌套结构）或 NaN（计算型字段）是导入这条关键路径上最现实的风险输入；这两条分支决定「整次导入拒绝还是静默通过」，没有测试意味着序列化契约的边界没有锁定。失败场景：未来重构 serializeValue 时把 demand 误删或放宽，导入会静默带上非法值，现有测试全绿。
- 建议：补两条用例：对象值被拒（词条「字段值格式错误」）、NaN/Infinity 被拒（词条「数字必须有限」）。

### [minor] importPreview 的完整性冲突分支与取消路径没有测试 — rxdb-admin-template/packages/collaboration/src/client/workspace-view.spec.ts:113
- 证据：「预览匿名数据导入」describe 只有两个用例：同 ID 冲突 + 确认复制（第 118-130 行）和超上限禁用确认（第 131-144 行）。checkRecords 返回非空（checks.length > 0）的分支——「冲突 X 条」error 徽标、冲突明细列表渲染、以及「带完整性冲突时确认按钮仍然可用」这个关键行为——从未被执行；「取消」按钮路径也没有用例。完整性冲突列表是预览对话框的核心功能（关系缺失、唯一性冲突等都要在这里如实呈现），且「有冲突仍可确认」是产品决策（草稿允许不合格、合并时再拦），没有测试锚定这个行为容易被当成 bug 改掉。失败场景：注入一条 required 字段缺失或关联目标不存在的记录，断言对话框出现「冲突 1 条」徽标与明细、且确认按钮保持可用——现有套件里找不到任何一条这样的用例。取消路径（点「取消」后 dialog 从 document 移除、不调用 importRecords）同样无覆盖。
- 建议：补三条用例：注入完整性冲突断言徽标与明细且确认按钮可用；点「取消」后 dialog 移除且不调用 importRecords。

### [minor] 邀请令牌明文随待确认请求记录写入 sessionStorage，最长可滞留到用户确认或放弃 — rxdb-admin-template/packages/collaboration/src/client/controller.ts:1166
- 证据：`acceptInvitation` 按设计把明文令牌放进 `accept_invite` 命令（第 452 行 `tokenHash: token`，HTTP 层才做 SHA-256，model.ts:489 有此约定）；`executeCommand` 里 `accept_invite` 不是 lightweight（第 63、1154 行），第 1166 行把整个命令 JSON 写入 `admin-collaboration-pending:<用户>` 的 sessionStorage 记录。model.ts:257 声明的原则是「明文不进入（服务端）状态」，但客户端把这条携带入队能力的明文令牌落进了同源可读的 sessionStorage，且生命周期显著长于 URL——外壳在接受成功后立即 `history.replaceState` 擦掉 URL 里的令牌（mount.ts:159），而 sessionStorage 里的记录在 `unavailable`/`uncertain`/`expired` 失败路径上会保留到用户手动确认或放弃（最长 30 天回执保留期后仍可滞留）。失败场景：同源 XSS 或恶意浏览器扩展在用户接受邀请失败（例如离线）后读取 sessionStorage，拿到仍有效的邀请令牌并抢先入队；对比 URL 载体，sessionStorage 让令牌在页面跳转后继续存活，扩大了暴露窗口。严重度判断为 minor（令牌是单次邀请能力、sessionStorage 同源隔离）。
- 建议：pending 记录中的令牌字段做脱敏（如存 SHA-256 或省略，失败重发时再向调用方要回令牌），或在确认/放弃路径上主动清理该键；补用例断言 pending 记录不含明文令牌。

### [minor] revokedUsers 只增不清：被移出后重新加入的成员在线状态整个会话内都被隐藏 — rxdb-admin-template/packages/collaboration/src/client/controller.ts:984
- 证据：`onRevoked` 把撤权用户 ID 加进 `revokedUsers`（第 984 行），`visibleSessions`（第 894-897 行）在成员过滤之外再过滤这个集合；该集合只在 `selectWorkspace`/`lock`/`lockTeam` 时清空（第 313、610、629 行）。撤权是瞬时事件，重新加入是常见操作（管理员误删后恢复），但集合没有随成员列表重读同步——`adopt` 每次都用新成员列表重算 presence，却继续扣掉早已重新在册的用户。失败场景：成员 A 被撤销 → 在线列表立即移除 A（预期行为）；管理员重新邀请 A 并接受 → 团队页成员列表已含 A、A 也确实在线，但本页面整场会话里 A 的头像永远不出现，直到用户切换团队或重新登录才恢复。影响仅为协作提示展示，不涉及权限（Presence 不授权）。
- 建议：adopt 重算 presence 时把「当前在册成员」从 revokedUsers 中移除（或改为按成员列表差集即时计算，不依赖累积集合）；补用例覆盖撤销后重新加入。

### [minor] Esc 收起只挂在 host 上：焦点 Tab 出菜单或重绘重建后键盘无法关闭菜单 — rxdb-admin-template/packages/collaboration/src/client/account-menu.ts:108
- 证据：`escape` 监听器注册在 `host` 元素上（第 117 行），keydown 只在焦点位于 host 子树内时才冒泡到它；`render()` 用 `replaceChildren` 整块重建（第 40 行），重建不恢复焦点。菜单是「点击外部关闭 + host 内 Esc 关闭」的双机制，但键盘用户用 Tab 遍历菜单项、焦点越过「退出账号」落到菜单外时，Esc 不再经过 host，而 document 级只有 click 关闭没有 Esc 兜底（mount.ts 的 `escapeMenus` 挂在协作面板自己的 host 上，不含账号菜单）；同样，会话 change（在线/离线翻转、语言切换经 `subscribeLanguage`）触发 `render()` 时 details 被销毁重建，焦点掉到 body，Esc 随之失效。失败场景：键盘用户打开账号菜单 → 按 Tab 两次把焦点移出菜单 → 菜单保持展开且无法用键盘关闭；或菜单展开期间语言切换触发重绘 → 焦点丢失、Esc 失效。现有测试（account-menu.spec.ts「点在菜单外或按 Esc 收起」）用 `host.dispatchEvent` 模拟 Esc，绕过了真实浏览器的焦点前置条件，属假绿。
- 建议：Esc 监听改挂 document（或对 details 的重建显式恢复焦点），并在测试中用真实焦点/键盘事件验证；补「Tab 出菜单后 Esc 仍能关闭」用例。

### [minor] 首次打开任务失败/被取消时，已建好的任务分支成为团队库里的孤儿分支，反复重试累积占用磁盘 — rxdb-admin-template/packages/collaboration/src/client/team-tasks.ts:156
- 证据：`prepare()` 里 `createTaskBranch()` 在 `demand(epoch === this.generation ...)`（第 156 行）之前执行 `branchAt(database, branchId, task.base)` + `switchBranch` + `pull`；若在分支建好之后、demand 之前发生退出/切团队（generation 同步递增）或任务分支的 pull 网络失败，demand 抛 'cancelled' / 异常向上传播，账本不写条目。分支 ID 由 `taskBranchId()` 每次生成随机后缀，下次重试会建一条全新分支，旧分支连同已导入的提交永久留在团队库里——代码里没有任何 deleteBranch/清理路径，快进另起分支（fastForward 第 257 行）也有同样的模式。失败场景：移动端用户首次打开任务时断网（任务分支 pull 失败），重试成功——每次失败都在本地 SQLite 里留下一整条含完整提交的分支副本；反复发生在信号不稳环境（本包的目标场景）下会无界累积磁盘占用。无数据正确性损失。
- 建议：分支创建失败/被取消时回滚（deleteBranch 或先校验 generation 再建分支），或在下次重试时复用/清理孤儿分支；补用例断言失败路径不留孤儿分支。

### [minor] commit() 的 3 次重试语义与 uploadChunk 的 4MiB/100 条边界没有任何测试覆盖 — rxdb-admin-template/packages/collaboration/src/client/team-tasks.ts:185
- 证据：`commit()` 的 for 循环（第 185-194 行）在捕获位对不上时重读状态、带新凭据重试、3 次后抛 'stale'——这段有真实语义（重读后 entryCount 归零则返回 undefined、重试成功会带上别处写入的改动）的路径在 team-tasks.spec.ts 里零覆盖（grep 无 retry/stale 相关 commit 用例，集成 spec 也只走一次成功）；`uploadChunk()` 未导出，commitBatchLimit=100 与 requestBodyLimit=4MiB 的分批边界、单提交超 4MiB 抛 'limit' 的「死胡同」错误路径（用户攒下的一次大改动永远同步不上去，只能得到一条错误提示）也没有任何用例证明其行为符合 commit.ts 文档描述的取舍。这些是防御性分支，回归时不会红——例如有人把重试改成不重读状态，或把字节预算算错让 100 条的小提交提前撞 limit，现有测试全绿。
- 建议：至少为 commit 重试（第二次尝试成功、三次后 'stale'）与 uploadChunk 的两种截断（按条数/按字节）各补一条用例。

### [minor] resolveConfig 仅按 navigator.onLine 分支、在线时 fetch 失败直接抛出：假在线时既不回退缓存配置，也到不了平台会话层的离线恢复路径 — rxdb-admin-template/packages/collaboration/src/client/session.ts:272
- 证据：resolveConfig 在 `navigator.onLine` 为 true 时 `await this.loadConfig()`，fetch 失败直接抛出，只有 navigator.onLine 为 false 才用缓存的公开配置。navigator.onLine 在「连着路由器但无互联网」（captive portal、DNS 故障、代理异常）时仍为 true，此时配置端点不可达；而本机可能已有缓存配置与未过期的本机身份，类文档（session.ts:57-60）承诺「离线冷启动只沿用未过期的那份」「连不上 Auth 按离线处理」，实现却以浏览器在线标志而非真实可达性为离线判据。失败场景：已登录过的用户带着有效缓存会话，网络处于假在线状态 → initialize 抛裸 fetch 错误（而非按离线继续），应用经 auth-gate 的 catch 落到登录页（不是崩溃），登录页重试同样无配置可用，用户在真实联网恢复前无法使用本机数据；与「initialize 无重试」叠加是硬死胡同。
- 建议：loadConfig 的网络失败/超时回退到缓存配置并继续走会话层离线判定（真实可达性优先于 navigator.onLine）；补假在线（fetch 拒绝但 onLine=true）用例断言沿用缓存会话。

### [minor] 缓存公开配置只做 JSON.parse 不做形状校验（as AuthConfig 强转）：错误形状的缓存值导致下游 SupabaseSession 报晦涩错误，且坏值永久留存 — rxdb-admin-template/packages/collaboration/src/client/session.ts:253
- 证据：readConfig 对 `JSON.parse(cached)` 结果直接 `as AuthConfig` 信任其形状，不校验 supabaseUrl/supabaseKey 是否为字符串。这与「JSON.parse 裸 SyntaxError」是不同缺陷——解析成功但形状错误（`{}`、`"hello"`、旧版本写下的不同字段名）时，adopt() 把 `supabaseUrl: undefined` 等传给 SupabaseSession，错误要等到 platform.start() 时才以 supabase-js 的原始报错冒出，而不是协作词条（如「认证未配置」）；坏值会一直留在 localStorage，每次冷启动都复现，用户只能手动清站点数据。失败场景：应用升级改变了缓存配置形状（或任何同源脚本写了同名键）→ 冷启动反复报无法理解的错误。
- 建议：解析成功后校验 supabaseUrl/supabaseKey 为非空字符串，不合格视为无缓存（清理键 + configuration 词条）；与 readConfig 的 try/catch 修复合并实施，补形状错误用例。

### [minor] presence 的 userId 缺白名单校验（仅 typeof 检查）：可伪造任意成员的在线身份，与文档「不合规取值不进界面」不符 — rxdb-admin-template/packages/collaboration/src/client/workspace-feed.ts:56
- 证据：sessionsOf 对 presence 的 sessionId 用 identifier() 白名单校验、prId/recordId 用 nullableIdentifier() 校验，唯独 `meta['userId']` 只查 `typeof === 'string'`，且没有长度上限。文档注释（workspace-feed.ts:26 与 51）声明「在线状态是成员自己上报的，不合规的取值不进界面」，载荷确实由各会话自报（channel.track 的 payload 由本端构造，但任何客户端都可改）。失败场景：恶意或 bug 的团队成员上报 `userId` 为其他成员的 id（冒充他人显示在线与查看内容），或等于受害者自己的 user.id——chrome.ts:200 的 `person.userId === controller.user?.id` 会给自己那一行追加「（你）」，造成误导性在线状态；也可塞入超长字符串进入 presence 状态与 DOM。渲染路径用 textContent 不致 XSS，故定为 minor。
- 建议：userId 纳入 identifier() 白名单校验（同 sessionId 口径，含长度上限）；与 workspace-feed.spec.ts:109 的 nit 一并补用例。

### [minor] 审批策略草稿以 policy.version 为键：他人并发保存策略时重绘重置草稿，未保存的阶段编辑被静默丢弃 — rxdb-admin-template/packages/collaboration/src/client/admin-view.ts:334
- 证据：policyDrafts 的 key 由 `JSON.stringify([user, teamId, appId, policy.version])` 组成，key 变化时用 `structuredClone(policy.stages)` 重置草稿。草稿重置不需要等用户点保存失败——另一位管理员的策略变更通过变更信号触发 refresh（controller.refresh 在 revision 前进时 adopt 新快照并 changed()）→ 重绘时 policy.version 已 +1 → key 变化 → 本端用户正在编辑或已编辑未保存的阶段增删、名称、人数、审核人、前置依赖全部被静默清空，界面没有任何「策略已被他人更新」的提示。失败场景：两个管理员同时编辑审批策略，一方保存后，另一方改到一半的草稿直接消失，只能凭记忆重做。
- 建议：草稿键不绑定 version（按 user/team/app 键控），或在版本变化时检测未保存草稿并提示「策略已被他人更新」让用户选择保留/放弃；补并发保存用例。

### [minor] 审批阶段表单不预校验服务端必拒的输入：minimum 清空得 0（可输 2.5），无 review 权限成员仍可勾选，错误只能在保存后以服务端词条出现 — rxdb-admin-template/packages/collaboration/src/client/admin-view.ts:389
- 证据：`stage.minimum = Number(minimum.control.value)`——输入框清空时 Number('') = 0，输入小数得非整数，`input.min='1'` 属性并不阻止这些值；服务端 membership.ts:52 的 `stage.minimum > 0 && Number.isInteger(stage.minimum)` 一律拒绝（词条「审批阶段或人数无效」）。同样，没有 review 权限的成员勾选框仍然可用（仅显示「（无审核权限）」提示），勾上后保存必被服务端 membership.ts:62 拒绝（「阶段审核人没有审核权限」）。失败场景：管理员清空「批准人数」后保存、或勾选提示为无审核权限的成员后保存 → 保存失败，需逐项排查（错误词条不指向具体阶段）。
- 建议：在保存前用与服务器相同的规则（minimum 为正整数、reviewers ⊆ 有 review 权限的活跃成员）预检并就地提示；或至少禁用无审核权限成员的勾选框。

### [minor] acceptInvitation 与 switchContext 同为「动作成功前就清掉 PR 选中态并切回工作区」的独立调用点（解析失败场景不成立，真正触发是 await 后的拒绝路径） — rxdb-admin-template/packages/collaboration/src/client/mount.ts:155
- 证据：第一轮只报了 switchContext（148 行），acceptInvitation（153-161 行）存在同一缺陷且触发面更广：parseInvitationLink 在复位之前执行并同步抛错，此时复位不会执行、视图与选中态保留——解析失败场景不成立；真正触发的是 await 后的拒绝路径——controller.acceptInvitation 里 assertSaved 拒绝（有未保存输入）或服务端拒绝（令牌已消费/无效/过期）时，`prs.selected = null; prs.selectedRecord = null; view = 'workspace'` 已经在 await 之前执行完毕。场景：用户在 PR 分区查看某条 PR 的讨论，从团队切换菜单打开「接受团队邀请」对话框并贴入一个坏链接——邀请没被接受，但面板已跳回工作区、PR 选中态丢失（错误提示里没有任何引导回原 PR 的信息）。
- 建议：把 UI 复位挪到 await 成功之后（与 148 行同一修法）；补用例断言 assertSaved/服务端拒绝后视图与选中态保持不变。

### [minor] formDrafts.restore 对 sessionStorage 草稿的 JSON.parse 无防护：脏数据在进入该 persistent 上下文的那一次渲染抛 SyntaxError/TypeError，最坏情况初始渲染就命中脏键导致面板停在未登录静态卡片 — rxdb-admin-template/packages/collaboration/src/client/mount.ts:278
- 证据：renderPage 每次渲染都会调用 formDrafts.restore，而 form-drafts.ts:57-60 对 `admin-collaboration-form:<context>` 的值直接 `JSON.parse(saved)` 后 for-of 遍历：值不是合法 JSON 时抛 SyntaxError，是合法 JSON 但结果为 null/对象等不可迭代值（旧版本写入的形状变化即可造成）时抛 TypeError。persistentContext 在解析前已赋值，后续渲染跳过解析，并非每次渲染都抛；常规后果是该次渲染跳过草稿与焦点恢复、持久草稿被清空、异常逃逸到 change 处理器或 perform 的 finally；最坏情况是初始渲染（先于 controller.initialize）就命中脏键，mountCollaboration 同步抛错、初始化不再执行、面板停在未登录静态卡片且无卸载函数。与 controller.pending() 的 try/catch 加形状校验不一致。
- 建议：同 form-drafts.ts:59 的修法：restore() try/catch + 形状校验（必须为可迭代对象），失败清理坏键视为无草稿；补「脏值存在时面板仍正常渲染」用例。

### [minor] 未登录状态下 controller.message 一律不渲染：首次使用离线、服务未配置等初始化错误被吞，signedOut 文案误导 — rxdb-admin-template/packages/collaboration/src/client/mount.ts:368
- 证据：notices() 用 `controller.user && controller.message` 门控提示条，而 initialize 的关键失败都发生在 user 仍为 null 时：离线首次使用抛 'offline'（「首次使用需要联网登录」）、公开配置读不到抛 'configuration'（「团队协作服务尚未配置或响应格式不正确」）。失败经 perform→controller.failure→notify 写入了 message，但 user 为 null 导致提示永不显示，用户只看到 signedOut 卡片上的固定文案「登录状态已失效或已退出」——对从未登录过的用户这是错误表述，且真实原因（需要联网/服务未配置）无处可见，用户只能盲试。该门控可能是为了防止退出后残留消息，但代价是初始化阶段全部错误静默。
- 建议：至少让 signedOut 视图能展示 message，或区分「从未登录」与「会话失效」两种文案，使初始化错误可见；补离线首开用例断言提示条出现。

### [minor] JSON 内容类型但响应体损坏时，response.json() 抛原生 SyntaxError 逃逸 CollaborationError 分类 — rxdb-admin-template/packages/collaboration/src/client/api.ts:89
- 证据：`parse()`（api.ts:89）与 `unavailable()`（api.ts:103）只要 content-type 含 application/json 就直接 `response.json()`，响应体截断或损坏时抛原生 SyntaxError，不经任何包装。代码注释（api.ts:90-91）自己承诺平台层非服务格式的错误统一显示「请求失败」，且类 TSDoc 承诺重发耗尽时「抛出 `unavailable`」——但重试耗尽的 503 若 JSON 损坏，抛的是 SyntaxError 而非稳定的 `unavailable` 错误码，调用方按 code 分支的逻辑（controller.ts:1192-1198 的保留判断、重试引导文案）全部失配。失败场景：代理/网关返回 content-type: application/json 但正文被截断的错误页 → 用户看到「Unexpected end of JSON input」这类原始英文技术消息（不在 zh-CN 词条表里），且 unavailable 的语义丢失。
- 建议：parse()/unavailable() 对 json() 加 try/catch，解析失败按 response.status 归类包装（5xx→unavailable、其余→平台级「请求失败」词条）。

### [minor] pull() 对 more=true 且 commits 为空的页取 page.commits[-1].commitId 抛 TypeError，且对重复页无上限保护 — rxdb-admin-template/packages/collaboration/src/client/team-tasks.ts:502
- 证据：`pull()` 循环里只要 `page.more` 为 true 就执行 `seen.push(page.commits[page.commits.length - 1].commitId)`，未校验 commits 非空；也没有「页尾提交已见过」的去重或页数上限。这是对服务端页边界协议（more=true 必带至少一条提交）的单一信任，错误注入时直接崩溃而不是报 CollaborationError；若服务端因边界 bug 反复交回同一批提交且 more 恒真，循环永不停。失败场景：下发接口在过滤 known 提交后交回空页但 more=true（客户端 known 集合与服务端分页窗口错位）→ TypeError 打断 prepare/fastForward 的整条导入链路，错误信息是原始 JS 异常而非可理解的协议错误；服务端退化时则无限循环、页面一直忙。经 REFUTED 裁定后的真实残余：契约违约时以裸 TypeError 而非干净 demand 报错、无页数上限，为 minor 级健壮性缺口。
- 建议：循环入口 demand(page.commits.length || !page.more) 报协议词条，并加页数上限（或 seen 去重检测）防无限循环；补错误注入用例。

### [minor] fastForward 建新分支并切换后 pull 失败：账本未更新而库已在新分支，后续 view() 报误导性 stale 且重试累积孤儿分支 — rxdb-admin-template/packages/collaboration/src/client/team-tasks.ts:259
- 证据：`fastForward()`（team-tasks.ts:256-261）先 `branchAt()` 建随机后缀新分支并 `switchBranch()`，再 `pull()`；pull 失败（网络错误、dirty）时函数直接抛出，账本里的 entry 仍是旧 branchId 与旧 remoteHead，而数据库当前分支已切走——账本与库的真实状态脱钩。失败场景：另存为新任务后跟随远端时网络中断 → 之后每次 `view()`/`save` 走 `branchStatus()`（team-tasks.ts:406）都报「其他页面已修改草稿」的 stale（实际是本次失败留下的状态，误导用户去查其他页面）；再次 fastForward 会用新的随机后缀再建一条分支，孤儿分支随每次失败累积。`createTaskBranch()`（prepare 失败重试）同样每次随机后缀新建分支，同属一类。数据不丢、可恢复，但错误指引与分支泄漏属实。
- 建议：pull 失败时把分支切回旧分支（或更新账本记录新分支状态）保持账本与库一致；与 team-tasks.ts:156 的孤儿分支清理合并处理。

### [minor] changes()/previewControls()/reviewControls() 对 snapshot.tasks.find 用非空断言，任务缺失时整个渲染抛 TypeError — rxdb-admin-template/packages/collaboration/src/client/pr-view.ts:312
- 证据：`changes()`（pr-view.ts:312）、`previewControls()`（:507）、`reviewControls()`（:677）都以 `data.tasks.find(t => t.id === pr.taskId)!` 取任务并立即读 task.base/task.head；任务不在 snapshot.tasks 时抛 TypeError，mount 的整块重绘中断。同文件 `header()`（pr-view.ts:271）用 `task?.name ?? shortId(pr.taskId)` 防御性处理任务缺失，controller.historyRange（controller.ts:1052-1054）也对「PR 与任务不在摘要里」返回 undefined 并显示占位——视图层却用非空断言，口径不一致。失败场景：当前服务端 reader.team 保证窗口内每个 PR 的来源任务一并下发（reader.ts:252 把 prs.rows 的 task_id 全部补读），所以今天不可达；一旦服务端窗口逻辑改动（如任务可删除、窗口拆分），选中旧 PR 即整页崩溃。
- 建议：查不到任务时显示占位/短 ID，不中断渲染（同前一条 pr-view.ts:312 的修法）。

### [minor] prStatus[pr.status] 对未知状态值无兜底，版本漂移时渲染崩溃；与 auditLabel 的未知值处理口径不一 — rxdb-admin-template/packages/collaboration/src/client/pr-view.ts:188
- 证据：`list()`（pr-view.ts:188）与 notifications-view.ts:41 直接 `prStatus[pr.status].label`，`prStatus` 是编译期穷尽的 Record，运行时服务端数据不受类型约束。客户端旧缓存/旧版本（service worker、长期不刷新的页签）与升级后的服务端存在版本漂移时，新 PR 状态值不在 Record 里 → status 为 undefined → `.label` 抛 TypeError，PR 列表或通知页整块渲染崩溃。同文件 `auditLabel()`（pr-view.ts:1076-1078）对不认识的审计动作显式原样显示，团队自己的约定是未知服务端值要能容忍；PR 状态却假设永不新增。失败场景：服务端新增 PR 状态（如 deprecated）后，仍开着旧包的页签点进 PR 分区即白屏式中断，只能强刷。
- 建议：prStatus 查不到时降级为原样显示 status（或通用「未知状态」文案），与 auditLabel 口径一致；补未知状态值用例。

### [minor] recordPicker 每次重绘为全量记录重建 option 节点属实，但「titleOf 逐条解析 schema」不成立（schemaModel 记忆化、每轮仅调一次）；diffTable 与三方合并预览同样无条件全量构建 — rxdb-admin-template/packages/collaboration/src/client/pr-view.ts:642
- 证据：`recordPicker()` 对 `{ ...target, ...content.records }`（目标版本与候选合并后的完整数据集）逐条构造 <option> 并建 label，每次渲染都全量重建。整块重绘架构下快照每次变化都会重跑 `PullRequestView.view()`——包括 presence 位置变化（controller.ts:996-997 每次有效 presence 更新替换 snapshot）、每次按钮 perform 收尾、通知已读等；而同一视图里的记录表、差异表、提交内容全部是 disclosure 按需展开才构建的，只有这个下拉无条件物化整个数据集（diffTable 与三方合并预览同样无条件全量构建，下拉并非唯一例外）。失败场景：数千条记录的团队数据下，成员在 PR 间切换查看（presence 上报变化）就会触发 O(N) 的 DOM 节点重建与解析，产生可感知卡顿。
- 建议：recordPicker 做记忆化（依赖 target/records 引用变化才重建）或改搜索型下拉；顺带评估 diffTable/三方合并预览的同款重建。

### [minor] 点击通知只选中 PR 不加载它：PR 不在已加载窗口内时用户落入「选择一个数据 PR」空态，通知已标已读 — rxdb-admin-template/packages/collaboration/src/client/notifications-view.ts:60
- 证据：点击通知 → `read_notice` 标记已读 → `open(notice)` → mount.openNotice 只做 `prs.show(notice.prId, …)` 并重绘；`PullRequestView.view()`（pr-view.ts:106-116）在 `snapshot.prs.find(id === selected)` 落空时渲染「选择一个数据 PR 查看详情」空态，controller.prDetail（controller.ts:709-710）对窗口外的 PR 也直接返回 undefined，没有任何定向加载该 PR 的路径。通知窗口与 PR 窗口相互独立（各 50 条，reader.ts:242/249 分开取），服务端不会因为客户端点开通知而把对应 PR 放进窗口；旧 PR 收到新回复时其通知在前列，PR 本身却可能远在 50 条窗口之外。失败场景：团队有超过 50 个 PR 时，点开一条关于早期 PR 的通知 → 通知被标已读、右侧显示误导性空态（明明选中了 PR 却提示「先选一个」），用户只能反复点「加载更早的 PR」翻页直到找到它。无数据损失，属功能缺陷。
- 建议：openNotice 对窗口外 PR 定向加载并选中渲染（如按 ID 单条拉取/扩大窗口），与 notifications-view.ts:30 的修复合并处理。

### [minor] SW message 处理器对 urls 里的字符串做 new URL() 无保护，解析失败的串会抛出未捕获异常 — rxdb-admin-template/packages/collaboration/public/collaboration-sw.js:30
- 证据：message 处理器同步构造 `urls` 时对每个字符串条目执行 `new URL(value, self.location.origin)`（第 30 行），这个 map 在 try/catch 之外——try/catch（第 36-42 行）只包住异步的 cache.addAll 部分。代码对来源（event.origin、source.url）做了仔细校验，却没校验 urls 条目的可解析性；实测 `new URL('http://', base)` 抛 TypeError（空主机），`typeof value === 'string'` 过滤器拦不住它。失败场景：同源页面（或同源脚本被注入后）发 `{type:'cache-shell', urls:['http://']}` 时，异常逃出处理器、不发任何 `{ok}` 应答，页面侧 prepareOfflineShell（offline-shell.ts）等满 30 秒才以「离线页面缓存超时」拒绝。spec 的不可信输入表覆盖了坏来源与非字符串 urls，但没有一条解析失败的字符串（collaboration-sw.spec.ts 第 73-87 行），是错误注入的测试盲区。
- 建议：new URL 移入 try/catch（或逐个 try/catch），坏条目跳过或整体回 {ok:false, error}；补一条 'http://' 用例断言有应答。

### [minor] sync() 在 syncing 期间静默空转，并发调用被无声丢弃；在途同步期间「确认同步过期提交」按钮可保持可点，确认被丢弃后需再确认一次 — rxdb-admin-template/packages/collaboration/src/client/controller.ts:517
- 证据：`async sync(confirmExpired = false)` 开头 `if (this.syncing) return;`——第二次调用立刻 resolve undefined，不等待也不报错。调用方 `await controller.sync(...)` 会把立即 resolve 当成「同步完成」；尤其 `sync(true)` 是用户对过期上传的显式确认（task-view.ts:155「确认同步过期提交」），若它在在途同步（不存在自动同步，reconnect 只 refresh 不同步；在途同步是用户先点的「同步」按钮）进行中到达，确认被静默丢弃。且同步开始时不触发重绘（518 行置 syncing 后无 changed()），「确认同步过期提交」按钮在整段在途同步期间可保持可点（不只是双击窗口），点击后 sync(true) 秒回，随后在途同步按 controller.ts:1337 的 demand(remote===upload.head,'expired') 失败，用户刚做的确认被丢弃、需再确认一次。controller.spec.ts 没有任何并发 sync 用例。
- 建议：sync(confirmExpired) 在 syncing 时排队等待/返回可辨识的「已在同步」而非静默 undefined；置 syncing 时触发一次重绘让按钮即时禁用；补并发 sync 用例。

### [minor] threadEvents() 是唯一没有团队页守卫的内容读取入口，离线模式会发出注定失败的请求 — rxdb-admin-template/packages/collaboration/src/client/controller.ts:740
- 证据：其余所有同步读取入口在无团队页时都直接返回 undefined 且不发请求——commitContent/candidateContent 经 sharedBranch() 的 demand(snapshot,'stale') 抛错后由 contentFailed 静默吞掉，sharedRecords/auditEvents/commitHistory/prDetail/schema 都显式判 `this.snapshot`。唯独 fetchThreadEvents（第 1123-1133 行）只 demand activeWorkspace()，随后用离线任务模式下合成的 workspace 条目直接调 `this.reader.audit(...)`。API 行为不对称，违背「离线只编辑团队库」的既有约定（controller.ts 类注释第 89 行）。失败场景：离线打开本机任务时（snapshot 为 null）若任何视图调 threadEvents，会发一个注定失败的 Supabase 请求，失败经 contentFailed → failure 把错误提示推到界面上，而其他面板都安静地不显示。当前挂载代码 mount.ts:296 在 snapshot 为 null 时只渲染 taskView、pr-view 的调用点（pr-view.ts:844）不可达，所以是潜伏缺陷。
- 建议：fetchThreadEvents 入口加与其它读取入口一致的 snapshot 守卫（无团队页返回 undefined/占位不发请求）；补离线模式用例。

### [minor] restoreRejections 用 Record<string, string> 声明，平台新增 reason 时 TS 不报错且消息变 undefined — rxdb-admin-template/packages/collaboration/src/client/controller.ts:75
- 证据：`const restoreRejections: Readonly<Record<string, string>>` 保存 5 条平台拒绝成因到中文词条的映射，第 570 行 `restoreRejections[result.reason]` 取值构造 CollaborationError。平台侧 WorkingTreeRestoreResult 的 reason 是封闭联合（'conflict' | 'dirty_working_tree' | 'incompatible_schema' | 'unreachable_target' | 'side_branch_target'，restore-command.ts:128-172），Record<string, string> 与它没有类型关联——平台新增一个 reason 时，TS 不会提示这里漏条目，运行时 `new CollaborationError('restore', undefined, ...)` 会产出一条没有 message 的错误，界面提示为空。失败场景：插件升级后新增拒绝成因，恢复历史版本被拒时用户看到空白错误条（没有兜底可走）。
- 建议：把映射声明为以 reason 联合为键的类型（Record<WorkingTreeRestoreResult['reason'], string> 或 satisfies 该联合），让新增 reason 变成编译错误。

### [minor] loadEarlierPrs/Tasks/Notices 三个窗口放大方法在 controller 层完全没有测试覆盖 — rxdb-admin-template/packages/collaboration/src/client/controller.ts:362
- 证据：controller.spec.ts 覆盖了 loadTeamRequest 的共享/去重（同窗口并发刷新共享一次请求、force 不复用在途请求、命令刷新与通知合并），但从未调用 loadEarlierPrs/loadEarlierTasks/loadEarlierNotices。这三个方法是唯一改变 `this.windows` 的路径，而 loadTeamRequest 的共享键（第 805-809 行）显式比较 `windows.prs/tasks/notices`——窗口放大后的刷新必须不与在途的同窗口请求共享、并发起新请求，这一分支条件没有任何用例驱动；同时「放大窗口后团队页带回更多 PR/任务/通知」这一用户可见行为也没有断言。视图层 spec（pr-view.spec.ts、workspace-view.spec.ts、notifications-view.spec.ts）只用 vi.fn 替身验证视图调用了方法，真实实现从未执行。失败场景：将来在共享条件里误删 windows 比较（认为窗口不变）时，用户点「加载更早」会拿到在途的旧窗口结果、列表不增长，现有测试全绿。
- 建议：补用例：窗口放大后 refresh 与在途同窗口请求不共享、并发新请求；断言窗口变更后团队页内容增长。

### [minor] text/label 规则不拒孤立代理项（U+D800–U+DFFF），请求落 jsonb 时事务回滚变 500 — rxdb-admin-template/packages/collaboration/src/server/input.ts:5
- 证据：`text`/`label` 只查长度（≤10000）与 trim，不查字符类。records.ts 的 assertFields 只对记录字段值拒 U+0000，命令文本字段（pr.title/description、thread.body、review.reason、dismiss.reason、invite.email、policy 阶段名、resolution 自定义 value 等）对 NUL 与孤立代理项都不设防；JSON.parse 会把请求体里的 \uD800 转义还原成孤立代理项字符串。所有写库路径都经 JSON.stringify → jsonb_to_recordset($n::jsonb)（pg-workspace.ts 的 insertRows/audit，pg-store.ts 的 append），PostgreSQL 的 json 解析拒绝未配对的代理项（22P02 类），整事务在审计/候选/策略的 jsonb 插入处回滚。失败场景：客户端提交 body 含 \ud800 的 thread 命令 → parseCommand 通过 → 引擎通过 → 写回时 PG 报错 → 非 CollaborationError → 500，且响应文案是「服务暂时不可用，请稍后按原请求重试」，引导客户端重试一个永远不可能成功的请求（回执未写入，重试同样失败）。修 NUL（加 !includes('\u0000')）不会顺带修代理项。
- 建议：text/label 规则同时拒绝 U+0000 与孤立代理项（正则 /[\u0000\ud800-\udfff]/），与 NUL 修复一起做并共用词条；补代理项用例。

### [minor] 合并提交单元数可超 maxChanges（10000）：候选变更与 touched 均无上限、mergeCommit 不经 assertUnits 校验即可入库，未来重新解析会被本包自己的 'limit' 拒绝 — rxdb-admin-template/packages/collaboration/src/server/governance.ts:338
- 证据：candidate.changes = diffRecords(inputs.target, merged.records)（governance.ts:202）把删除也算单元；touched（共享侧∪任务侧自 base 以来的改动并集，merge-inputs.ts:164-166）没有上限；mergeRecords 末尾的 assertRecords(result)（records.ts:46）只数「存活」记录不超过 10000。于是 touched=15000（其中 6000 条被合并删除、9000 条存活）时 makeCandidate 能通过全部检查，却合成出最多约 20000 个单元的合并提交；合并提交从不经 assertUnits/parseCommits 校验，append（pg-store.ts）也不设限。违反本包自己强制的交换记录不变式——records.ts:13 maxChanges=10000「单个提交最多包含的变更数」，assertUnits（commit.ts:80）对每个客户端上传的提交执行；服务端合成的合并提交是平台交换记录，却是本包自己的严格导入路径（parseCommits）会以 invalid_units 拒绝的记录。失败场景：长命任务从较老的共享头分叉，共享侧多次合并累计改动超过 10000 条记录、任务侧删除大批记录后合并——候选、检查、审批全部通过并合并，产出超限提交；任何未来对该历史的重新解析/导入（跨服务器迁移、客户端全量重导入、审计重放）都会拒绝这条记录。无当前运行期失败，属边界/契约隐患。
- 建议：mergeCommit 合成后对单元总数执行 assertUnits 同款上限检查（超限拒绝合并并报清晰错误），或把 touched 纳入候选规模校验；补大体量合并用例。

### [minor] run() 的「失败时存储保持原样」契约在提交存储侧不成立：commits 在 save() 之前已写入 — rxdb-admin-template/packages/collaboration/src/server/memory.testing.ts:368
- 证据：`MemoryWorkspace.run` 的 TSDoc（第 362 行）承诺「失败时状态与存储保持原样（只在引擎成功之后才写回）」。但 `runCommand`（service.ts:30-32）先执行 `store.commits.append(effects.commits)` / `apply(effects.shared)`，之后才调用 `store.save`。若 save() 抛错——当前仅存的路径是第 429 行 schema `exists`、第 436-440 行任务头 `diverged`、第 442 行共享头 `stale` 这几处 CAS demand——被拒绝的命令已经把提交行和共享记录永久写进了 `MemoryCommitStore`，且 `state` 已部分变异（状态侧由另一条发现覆盖，本条是存储侧的另一半）。PostgreSQL 实现整段在同一事务里，save 失败全部回滚。当前可达性低：加载器从同一份完整状态截取快照、单线程无交错，CAS 只能在测试经注入的引擎扩展在 await 间隙直接改 `state` 时失败；但双子的文档契约明确覆盖了这一情形，一旦触发会让后续断言看到脏数据。
- 建议：把 commits 写入延迟到 save 成功之后（或 save 前对 CAS 全部预校验），使内存双的失败语义与 PG 事务回滚一致；补注入 CAS 失败的用例断言存储无残留。

### [minor] 分页扫描行数金丝雀可真空假绿：没有断言任何执行计划确实被采集到 — rxdb-admin-template/packages/collaboration/src/server/audit-archive.integration.spec.ts:514
- 证据：第 500-524 行的性能金丝雀用 auto_explain 的 NOTICE 消息累加扫描行数（`scanCounter().rows()` 对 `admin_audit`/`audit_archive` 两个 Relation Name 求和），断言每页 ≤ `2*(limit+1)+4`。整个测试没有任何一处断言「至少采到一个计划」或「rows() 非零」：若采集静默失效——例如后续 supabase 镜像里 auto_explain 不再发 NOTICE、`client_min_messages` 被调高过滤 NOTICE、或 pool 'connect' 监听器的挂接时序出问题——每个 `perPage` 元素都变成 0，第 514、518、522 行三条边界断言全部真空通过。这条金丝雀守护的是部署预演里发现的真实回归（security_barrier 的 UNION ALL 合并投影分页会重扫游标之前的全部事件），一旦静默失效该回归将无人察觉。`LOAD 'auto_explain'` 失败会响亮报错，此风险仅在 NOTICE 采集环节静默断裂时成立。
- 建议：加一条「采集自检」断言：至少一个计划被采到（rows() 非零、perPage 长度>0），采集失效时测试响亮失败而非真空通过。

### [minor] DB 健康探针超时后底层查询不取消：挂起查询无 statement_timeout 兜底，可耗尽命令连接池 — rxdb-admin-template/packages/collaboration/src/server/health.spec.ts:65
- 证据：本测试（注释「不等它返回」）固化了 `measure()`（health.ts:65-83）的契约：超时只中止 HTTP 侧等待。但 `databaseProbe` 完全不理会 AbortSignal，`pool.query('SELECT team_id FROM admin_private.workspaces LIMIT 1')` 在超时后继续执行并占用连接池槽位；该池没有任何 query/statement 超时（runtime.spec.ts:54-55 明确断言连接参数不含 statement_timeout，repository 的 SET LOCAL 只作用于命令事务，不覆盖这条探针查询）。一旦数据库挂起（例如部署期间 --migrate 的 DDL 锁阻塞普通 SELECT），每次健康轮询都会泄漏一条在途查询并长期占住一个连接：edge 池 max=3、node 池 max=10，反复探测即可耗尽池，真实命令随之全部以连接池耗尽 503 失败。auth 探针没有这个问题（signal 传给了 fetch）。测试只覆盖了「响应不等探针」，未覆盖「探针工作本身有界」。
- 建议：同 health.ts:108 的修法：探针查询加 statement_timeout（或独立短超时连接/小池）；测试补「超时后探针不长期占用连接」的断言。

### [minor] member 命令改权限/停用成员时不重验 policy.stages[].reviewers，指定审核人失效后该阶段永远无法完成，全部合并被卡 — rxdb-admin-template/packages/collaboration/src/server/membership.ts:42
- 证据：member 命令（第 41-44 行）直接覆盖 member.permissions/active，不检查 state.policy。而 policy 命令（第 62 行）设置阶段时会校验 reviewers 都有 review 权限且 active，说明该不变量是设计意图。approval.ts 的 validApproval/stageProgress（第 48-68 行）只把「仍是有效成员、有 review 权限、授权代次未变、且在 stage.reviewers 名单内（名单非空时）」的批准计入，governance.ts:307 合并要求 stages.every(stage => stage.complete)。失败场景：工作区策略某阶段 reviewers: [R]、minimum: 1，管理员随后用 member 命令移除 R 的 review 权限（或停用 R）——命令合法且不报任何警告；此后 validApproval 对 R 恒为 false，名单外的成员一律不计入，该阶段 complete 恒为 false，工作区里所有进入该阶段的 PR 合并都被 'approval' 错误挡住，直到管理员察觉并重写 policy 或重新授权。没有任何 spec 覆盖这一交叉路径（契约与仓储测试的撤权用例都只用默认策略 reviewers: []）。
- 建议：member 命令移除 review 权限/停用含 review 的成员时，对引用该成员为 reviewers 的阶段做提示或拒绝（与 policy 命令校验对齐）；至少补一条「撤掉审核人权限后合并被卡、报 approval」的用例钉住现状或修复后行为。

### [minor] member 命令的反自提升边界（不能授予自己没有的权限、有效成员必须有 read）零测试覆盖 — rxdb-admin-template/packages/collaboration/src/server/membership.ts:27
- 证据：第 27-31 行 demand 每条新权限都在 actor.permissions 内（即管理员不能授予自己没有的权限），第 32 行 demand 有效成员必须带 read。这是防特权升级的关键边界：actor 可以把自己设为目标（userId=自己），没有这个检查，一个只有 read+manage 的成员就能把 merge 等自己没有的权限写进自己或他人的 permissions。grep 全部 spec（engine/split-state/contract/repository/read-projections 等）没有任何用例走这两条路径——契约测试 21 命令用例与撤权竞态用例里 admin 始终拥有全部权限，检查恒真（假覆盖）。失败场景：该检查一旦回归，manage-without-merge 的成员可自行提权且无任何测试变红；同理 active:true 不带 read 的成员会绕过所有 authorize 的 read 前置条件。
- 建议：补两条用例：manage-without-merge 成员授予自己 merge 被拒；active:true 不带 read 被拒。

### [minor] policy 命令的校验块（阶段 id 重复、人数越界、after 引用后置阶段、审核人无 review 权限）零测试覆盖 — rxdb-admin-template/packages/collaboration/src/server/membership.ts:50
- 证据：第 50-67 行校验 stage.minimum 为 1..100 整数、id 不重复、after 只引用已出现的阶段、reviewers 均为有 review 权限的有效成员，任一不符以 'invalid' 拒绝。所有 spec 里 policy 命令只出现两种形态——stages: [] 或单个合法阶段（contract.integration.spec.ts:434/642、repository.integration.spec.ts 多处），engine.spec.ts 的多阶段用例测的是 review 命令的「前置阶段未完成」，不是 policy 命令自身的校验。失败场景：after 顺序校验回归 → 阶段环依赖导致审批永远无法完成且静默落库；reviewers 权限校验回归 → 只读成员被任命为阶段审核人（他们无法批准，阶段按 minimum 死锁），两条回归都不会让任何测试变红。
- 建议：为 policy 校验补用例：重复阶段 id、minimum 越界、after 引用未出现阶段、reviewers 含无 review 权限成员，各断言 'invalid'。

### [minor] invite 命令自身的校验（邮箱格式、七天上限、权限 ⊆ 邀请人、已接受邀请重发）零测试覆盖 — rxdb-admin-template/packages/collaboration/src/server/membership.ts:84
- 证据：第 77 行拒绝重发已接受的邀请，第 78-83 行 demand 权限必须含 read 且每条都在邀请人自己的权限内，第 84-88 行 demand expiresAt 在 (now, now+7天] 内，第 89 行 demand 邮箱格式。engine.spec.ts 只覆盖 accept 时刻的复验（token 重发、过期、邀请人授权失效）与「重发吊销原 token」，invite 命令自身的四条校验没有任何用例；其中七天上限在 accept 处并不复验（accept 只查 expiresAt > now），所以该上限一旦回归完全无检测。失败场景：七天上限回归后邀请可无限期有效；权限 ⊆ 邀请人回归后，管理员可预埋超出自身权限的邀请（accept 时刻的 inviter 复验也失效时即提权），均无测试变红。
- 建议：为四条校验各补用例（含 7 天上限被拒、超权限邀请被拒、重发已接受邀请被拒）。

### [minor] /health 无鉴权无频控，每次调用打数据库池 + 出站 Auth 请求，可被未授权客户端放大耗竭小连接池 — rxdb-admin-template/packages/collaboration/src/server/health.ts:86
- 证据：handler.ts:182 对 GET /health 不要求令牌；handler.ts:169 的来源检查对不带 Origin 头的非浏览器客户端（curl、脚本）直接放行（`!origin` 即通过），healthCheck 每次调用都并行执行 databaseProbe（占一条命令连接池连接）与 authProbe（一次出站 fetch），探针结果不缓存、无速率限制、无并发上限。这使健康检查成为无凭据的放大点——数据库慢或不可达时每个 /health 请求会占住一条池连接直到 3 秒超时（叠加探针无 statement_timeout，挂起时占用更久），Edge 入口连接池 max 仅 3（runtime.ts edgeEntry），攻击者维持 3 个并发健康请求即可持续占满连接池，使所有真实命令按「连接池耗尽」返回 503，同时每个请求还向 Supabase Auth 发起一次出站请求放大负载。失败场景：数据库开始变慢（健康检查本应探测到的那类故障）期间，无人值守的脚本/攻击者高频打 /health，命令全部 503，健康检查本身因池满也永远 unavailable，服务无法自愈。
- 建议：对探针结果做短 TTL 缓存或对 /health 限流（简单令牌桶/来源限频）；与 databaseProbe 超时修复配合。

### [minor] JWKS fetch 无超时也无 AbortSignal，端点挂起时需验签的请求挂到 Node 入口的 requestTimeout（120 秒）或平台上限才被切断，期间 socket 与请求随重试堆积 — rxdb-admin-template/packages/collaboration/src/server/identity.ts:204
- 证据：KeySet.load() 对 JWKS 端点发 fetch 时不带 AbortSignal、不设任何超时（对比同包 authProbe 与 httpReporter 都经 AbortController 限时）。身份校验是稳态下每个请求的必经路径；JWKS 端点挂起（网络分区、中间代理黑洞、DNS 悬挂）时，verify() 永久等待，Node 入口的请求与底层 socket 全部堆积，客户端超时重试只会叠加更多挂起请求（出站 fetch 因 pending 去重只挂一个），形成资源耗竭。失败场景：生产环境 SUPABASE_JWKS_URL 所在网关不可达但 TCP 不拒绝（黑洞路由），带未知 kid 或重启后首次验签的每个请求挂到客户端放弃，进程句柄与内存随重试持续增长，服务实际停摆且无任何超时保护可触发恢复。identity.spec.ts:241 的『取 JWKS 失败』用例只覆盖了 503 与网络异常两种立即失败，挂起场景是测试盲区。
- 建议：JWKS fetch 加 AbortSignal.timeout（如 3-5 秒，与 authProbe 先例一致），超时/中止统一转 unavailable；补挂起用例。

### [minor] JWKS 返回非 JSON 或含不可导入 JWK 时抛原生异常按 500 返回，违背「失败按服务暂不可用（503）处理」契约 — rxdb-admin-template/packages/collaboration/src/server/identity.ts:208
- 证据：KeySet.load() 只把 fetch 网络失败与 !response.ok 转成 CollaborationError('unavailable')；`response.json()` 对 200 但非 JSON 的响应（如中间盒返回的 HTML 错误页）抛 SyntaxError，`crypto.subtle.importKey` 对格式不合规的 JWK 条目抛 DataError，两者都原样逃逸出 verify()，经 handler.ts 对非 CollaborationError 一律回 500 internal。与模块文档「取 JWKS 失败按服务暂不可用处理，不放行也不改用别的校验方式」不符——客户端按 503+Retry-After 语义对待 unavailable，却把同样的暂时性故障（配置发布期间的坏缓存、代理注入的错误页）当成 500 永久错误处理，重试策略失效；identity.spec.ts:241 只断言了 503 路径，未覆盖这两种 200-但-内容坏的情形。失败场景：CDN/网关缓存了 JWKS 端点的 HTML 响应（200），签名密钥轮换后所有验签请求变成 500，客户端放弃同步，而按契约本应 503 可重试、并在响应恢复后自愈。
- 建议：与 identity.ts:208 第一条合并修复：json()/importKey 异常统一转 unavailable（可选跳过畸形条目而非整体中断），失败也记录 fetchedAt 启用节流；补「200 + 非 JSON」用例。

### [minor] redact 不覆盖「裸的」opaque 令牌（refresh token 形态），与「不含 access / refresh token」契约不符 — rxdb-admin-template/packages/collaboration/src/server/monitor.ts:44
- 证据：脱敏规则只覆盖四种令牌形态——`eyJ` 开头的 JWT（规则 1）、`Bearer|Basic <值>` 头（规则 2）、`sb_*` API key（规则 3）、key=value 形式（规则 5，要求键后紧跟冒号或等号）。Supabase refresh token 是约 40 字符的 base64url 不透明串（非 eyJ 开头、非 hex、无 @），当它不出现在 Authorization 头、也不在 `token:`/`token=` 形式中时，任何规则都不命中，原样进入 error.message / error.detail 并随报告写日志或发收集器。模块契约（monitor.ts:2-3）声称报告「不含 access / refresh token」，该保证对裸令牌形态不成立；monitor.spec.ts:24-48 的用例只测了 Bearer 前缀与 key=value 两种形态，是测试盲区。失败场景：Auth 或第三方组件抛出的错误文本回显了请求里的 refresh token（如「session refresh token VZ8a… 已失效」式的消息、或 PostgreSQL detail 回显客户端提交的令牌值），该值会被整条泄漏到日志汇与 HTTP 收集器。实际暴露面取决于上游错误文本是否回显令牌。
- 建议：redact 增加对裸 opaque 串的规则（如 30-60 字符 base64url 串，或已知 refresh token 前缀/来源），并补对应用例；若无法可靠识别，至少在上游错误文本路径收紧透传。

### [minor] 每条评论命令在 FOR UPDATE 行锁下全量加载该线程全部评论，并在写回时对评论列表做全量 canonical 对比，成本随线程长度线性增长（N 条累计 N²） — rxdb-admin-template/packages/collaboration/src/server/discussion.ts:57
- 证据：reply / edit_comment / resolve_thread 经 gatherers.threadAction → loader.threads() 用 threadSelect 的 json_agg 加载线程的全部评论（pg-workspace.ts:107-113），写回时 stateChanges.threadChanges 再对 `before.comments` 与 `after.comments` 做全量 canonical 序列化对比（state-changes.ts:122-127），即使命令只追加或修改一条评论。与仓储「成本只与命令涉及的内容有关」的设计意图偏离——单条命令的数据库传输量与 CPU 都随线程评论总数线性增长，N 条评论的线程累计 N² 级总成本；对比同文件对回执的有界清理、通知只按窗口读取的做法，讨论线程没有类似的有界处理。锁为排他行锁，排队影响比「共享锁」更强。失败场景：支持/评审线程积累到数千条评论后，每条回复都要拉取并重比全部评论，单条命令从毫秒级退化到秒级，行锁持有时间同步变长，加剧同 PR 上其他讨论命令的排队；read-projections.integration.spec.ts 的 180 条评论用例（120 秒预算）恰好通过了阈值而察觉不到趋势。
- 建议：写回对比只对命令涉及的评论做差异（或按 before 快照的引用/指纹短路全量对比）；长期方向可对线程评论做窗口化加载；补一条大线程下的耗时/扫描量用例。

### [minor] 审计排除清单漏掉 invite 的 permissions/expiresAt：邀请清单仅管理者可见，审计却对全体成员开放 — rxdb-admin-template/packages/collaboration/src/server/engine.ts:202
- 证据：auditDetails 把 invite 命令原样展开进审计 details，仅剔除 tokenHash/email/commits/schema，因此每条 invite 审计事件对所有可读成员暴露该邀请的 id、permissions、expiresAt 与结果（{invitationId, version}）。邀请元数据在读取投影里是管理者专属——reference.testing.ts:76-88 的 invitations 只在成员拥有 manage 权限时返回，model.ts:376 的 InvitationSummary 也刻意 Omit 了 tokenHash；而 admin_audit 在 public 模式、任何可读成员都能读。engine.ts:195-201 的 TSDoc 说明排除清单是逐项斟酌过的敏感字段（tokenHash、受邀邮箱），却没有考虑邀请的权限与有效期。失败场景：普通成员通过团队页审计摘要或审计分页获知「有人在某时刻被邀请、授予了 edit/merge 权限、有效期到何时」——这些正是管理者专属的邀请清单视图里才有的信息。若团队认为邀请权限/有效期对成员可见可接受则非问题，但从排除清单的斟酌痕迹看更像遗漏。
- 建议：把 invite 审计 details 裁剪为不含 permissions/expiresAt 的形态（与 InvitationSummary 同口径）；若确为有意公开，在 TSDoc 记录该决定。

### [minor] Auth 确认调用无超时且畸形 JSON 走 500 而非可重试 503，测试只覆盖成功/4xx/5xx 三条路径 — rxdb-admin-template/packages/collaboration/src/server/auth.spec.ts:5
- 证据：authLookup.getUser（auth.ts:16-31）的 fetch 不带 AbortController/超时——Auth 连接被接受但不响应时，accept_invite 请求会挂到 Node 入口的 120 秒 requestTimeout 才被掐断；且 response.json() 解析失败（Auth 返回非 JSON 或中间层注入畸形体）抛出原始 TypeError，落到 handler 的 onError 路径按 500 处理，客户端拿不到「按原请求重试」的 503，与同类路径（JWKS 取失败转 unavailable、数据库超时转 unavailable）的处理口径不一致。identity.ts 的契约（Identities.confirm 的 TSDoc）与 handler.ts:63-66 的错误模型都把「依赖暂时不可用」定义为可重试的 503，Auth 这条链路却有两种静默偏差。测试盲区：auth.spec.ts 仅 3 个用例（成功、Auth 拒绝令牌、不可达/5xx），没有覆盖「Auth 挂起不响应」与「响应体不是合法 JSON」；httpReporter（monitor.ts:147-151）自带 2000ms 超时，说明项目对同类外呼有明确的超时先例，getUser 是漏网。失败场景：Auth 网关半死（accept 后不回包）期间，所有接受邀请的请求占满连接槽直至 120 秒超时，且客户端收到 500 后无从判断该不该原样重试。
- 建议：与 auth.ts:22 修复一致：getUser 的 fetch 加 AbortController 超时并把超时与解析失败统一转 unavailable；补两条对应用例。

### [minor] getUser 的 Auth 请求没有超时/AbortSignal，挂起的 GoTrue 会让 accept_invite 卡到入口级超时才结算 — rxdb-admin-template/packages/collaboration/src/server/auth.ts:22
- 证据：authLookup.getUser 用裸 fetch 调 `/auth/v1/user`，不传任何 signal，只把「reject」和「5xx」转成 unavailable。对比同一文件的同类调用——health.ts 的 authProbe 对同一个端点传 3 秒的 AbortSignal（health.ts:118），identity.ts 的 KeySet JWKS 请求同样无 signal。TSDoc（auth.ts:14）承诺「Auth 不可达…抛出 unavailable，客户端按原请求重试」，但 GoTrue 若接受了 TCP 连接却始终不回响应（过载、故障代理），fetch 永不结算，unavailable 永远不会产生。失败场景：accept_invite 请求在 Node 入口要等到 http.ts 的 requestTimeout=120s 才被掐断（Edge Function 则等平台墙钟限制），期间 worker/连接槽位被占用、客户端看到的是「挂起」而非可重试的 503，且错误报告中没有任何该请求的踪迹。
- 建议：用 AbortSignal.timeout 包一层，超时/中止一律转 unavailable；与 auth.ts:28/29 的 4xx 细分、json() 保护一起修。

### [minor] argv 分发不校验未知旗标，拼写错误的任务旗标会静默落入「初始化工作区」分支 — rxdb-admin-template/packages/collaboration/src/server/bootstrap.ts:28
- 证据：分发是 `if (--migrate) ... else if (--service-password) ... else if (--archive-audit) ... else 初始化`（bootstrap.ts:28-36），任何未识别的 argv（包括拼写错误）都被忽略，且两个任务旗标同时给出时 migrate 静默获胜，无警告。该 CLI 是部署期一次性命令，三个分支的副作用完全不同——初始化会真实创建团队工作区行。失败场景：部署脚本里把 `--migrate` 拼成 `--migrat`，若同一环境恰好配了 SUPABASE_URL、ADMIN_INITIAL_USER_ID、ADMIN_TEAM_ID 等初始化变量，命令不会报「未知参数」，而是真实初始化一个工作区（repository.initialize 会写入治理行/成员/根提交）；反之想初始化却误带 `--migrate` 只会跑迁移，操作者难以察觉任务没执行。dispatch 本身没有任何测试（无 bootstrap.spec，底层操作虽有 integration spec，但覆盖不到这段 argv 逻辑）。
- 建议：解析 argv 后对未知旗标/旗标冲突直接报配置错误（带变量名），并补 bootstrap.spec 覆盖分发逻辑。

### [minor] healthy() 的 30 秒 deadline 只在每次 fetch 结算后才检查，fetch 无 AbortSignal；服务接受连接但不回响应时轮询越过 deadline 继续挂住 — rxdb-admin-template/packages/collaboration/src/server/edge-fixture.ts:68
- 证据：healthy() 循环里 `await fetch(...)` 不带 AbortSignal，deadline 检查（edge-fixture.ts:73）在每次 fetch 结算之后才执行。deadline 只能兜住「连接被拒/非 2xx」这类快速失败，兜不住「服务接受了连接但不回响应」——fetch 永不结算，`Date.now() > deadline` 永远轮不到，函数设计的报错路径（`Edge runtime at ... never became healthy`）不会触发（Node undici 默认 headersTimeout 约 300 秒才拒绝，实际远晚于 30 秒，测试通常先被无关超时打断）。失败场景：edge-runtime 容器正常启动但主服务（main service）事件循环卡死（例如启动脚本挂起）时，startEdgeFunction 卡在 healthy() 里，最终由 vitest 的测试超时以与该 fixture 无关的报错中断整个测试，掩盖真实原因；deadline 承诺的 30 秒快速失败名存实亡。
- 建议：fetch 传 AbortSignal.timeout(1000) 之类，超时视同 false 继续循环，使 deadline 真正生效；补「accept 不回包」用例。

### [minor] governance() 对缺失的 policies 行不设防：stages 变 null 流入引擎，报 500 而非清晰内部错误 — rxdb-admin-template/packages/collaboration/src/server/pg-workspace.ts:167
- 证据：governance() 第二条查询用标量子查询取 policies.stages，没有像 schema/head/root 那样做空值检查（169-171 行对 schema、head、root 缺失都抛出描述性 Error），`members` 用 coalesce 兜成空数组，唯独 `stages` 可能为 null 且类型标注为非空（`stages: Workspace['policy']['stages']`），直接被赋给 `state.policy.stages`。治理行指向的 policy_version 对应行缺失（数据损坏，例如迁移不完整）时，null 会流入引擎——governance.ts 第 242/244/278 行直接调用 `state.policy.stages.find(...)` 与 `.length`，抛 TypeError。失败场景：某工作区 policies 表缺该版本行时，该工作区每一条命令都以原始 TypeError → 500 internal 结束，运维日志只能看到 `Cannot read properties of null`，与旁边对 schema/head/root 损坏的明确报错（『The schema N of team/app is missing』）不一致，排障成本高。与 publish() 静默空转是同族问题但位置不同（这里是读取入口）。
- 建议：stages 查询结果做 null 检查并抛描述性 Error（与 169-171 行同款）；补损坏场景用例。

### [minor] read() 的 finally 里 ROLLBACK 抛错会跳过 client.release()（第 32 行），连接槽位不归还且原始错误被 ROLLBACK 错误替换 — rxdb-admin-template/packages/collaboration/src/server/pg-read.ts:31
- 证据：pg-read.ts 的 read() 在 finally 中顺序执行 `await client.query('ROLLBACK'); client.release();`——若 ROLLBACK 本身 reject（例如查询期间连接被对端断开、Supavisor/PgBouncer 关闭连接），异常从 finally 抛出，`client.release()`（第 33 行）永远不会执行，且这个 ROLLBACK 异常还会替换掉 try 块里的原始错误。同仓库 repository.ts 的 transaction()（第 179-187 行）对 ROLLBACK 用 `.catch` 吸收、把 release 放在无条件执行的 finally 里，pg-read 没有沿用这个模式。失败场景：连接中断期间连续请求会让借出的客户端不经 release 路径归还（能否被 pg 连接池自动回收取决于错误是否触发池级 error 清理，无法依赖），错误路径下连接池槽位被占住；同时调用方拿到的错误从『查询失败』变成『ROLLBACK 失败』，unavailableReason 的分类随之失真。该模块 TSDoc 自称用于集成测试与容量基准，影响面有限。
- 建议：对齐 repository.ts transaction() 模式：ROLLBACK 用 .catch 吸收、release 放无条件 finally；补「ROLLBACK 失败仍 release」用例。

### [minor] migrate.ts 是全新模块却没有专属测试，仅被重型集成 spec 间接覆盖（违反 TDD 铁律） — rxdb-admin-template/packages/collaboration/src/server/migrate.ts:41
- 证据：server/ 目录下没有 migrate.spec.ts，三个导出（migrationsDirectory 的向上查找与找不到时抛错、readMigrations 的文件名排序与 .sql 过滤、applyMigrations 的按序逐文件执行）没有任何直接断言；唯一的间接覆盖是 contract-stack.testing.ts 与 4 个 *.integration.spec.ts 调用 applyMigrations 的快乐路径（迁移目录存在、迁移能跑通）。项目铁律「TDD：改动必须带测试」；迁移排序是 schema 演进的承重逻辑（靠文件名字典序保证顺序），目录查找失败的错误提示是部署排障入口，这些行为单测成本极低却全部裸奔。失败场景：若有人把 readdir 过滤改成大小写不敏感排序或引入非 .sql 文件误读，CI 在临时库上跑迁移仍可能全绿（集成库恰好按文件系统顺序返回），排序回归要到真实环境升级时才会暴露。
- 建议：补 migrate.spec.ts：目录向上查找（含找不到抛错）、readMigrations 排序与过滤、applyMigrations 顺序执行（用桩 runner 断言调用顺序）。

### [minor] redirectTarget 开放重定向守卫零测试覆盖 — rxdb-admin-template/packages/collaboration/src/auth.ts:14
- 证据：auth.ts 是本 diff 新增文件，redirectTarget 是登录回跳的唯一防线（拒绝非 `/` 开头、`//` 与 `/\` 开头），三个应用的登录页（如 apps/angular/src/app/pages/login-page.ts:19）都经它取回跳地址。全仓 grep 无任何 spec 引用 redirectTarget（包括 client/login-page.spec.ts），`//evil.com`、`/\evil.com`、空值/null、编码变体等安全关键分支全部没有用例；违反项目「TDD：改动必须带测试」铁律，且这是安全函数，回归无人看管。失败场景：后续重构（如改用 URL 解析）若引入缺口（例如只挡 `//` 忘挡反斜杠变体），CI 不会发现，登录页 `redirect` 参数可被利用做开放重定向。
- 建议：补 auth.spec：//evil.com、/\evil.com、空值/null、编码变体均回退默认路径；正常站内路径放行。

### [minor] all() 的 offset 分页与 admin_members 视图的 active 过滤相矛盾 — rxdb-admin-template/packages/collaboration/src/reader.ts:459
- 证据：CollaborationReader.all() 用 offset 递增翻页（found.length 作为 offset，每页 readPageSize=500 行），其文档声称「这些投影只追加、不删除，按升序翻页时新写入的行只会出现在末尾，不会让已读的页错位」；但 admin_members 视图（migration 202611170004_supabase_native.sql:49-52）的 SQL 是 `FROM admin_private.memberships m WHERE m.active AND admin_private.can_read(...)`——成员被移除（active 置 false）时该行从视图结果里消失，而 MemberRow 没有 active 列、team() 硬编码 `active: true`，说明视图必须过滤。视图结果集并非只追加，offset 分页假设不成立。失败场景：团队有 >500 名有效成员，第一页（offset 0）读完后、第二页（offset 500）发出前有一名成员被移除，剩余行整体前移一位，offset 500 会把原第 502 名当成第 501 名返回、原第 501 名被跳过——团队页成员列表静默缺人（客户端收到 members 信号重读后自愈，但本次渲染错误）。admin_invitations 的 state 变化不删行、无此问题，只有成员投影受影响。
- 建议：成员列表改用 keyset 分页（按 seq 游标，与 window() 一致）或把被移除成员改为软删除（active=false 仍保留行、过滤移到列上）；补 >500 成员 + 中途移除的用例。

### [minor] Service Worker 缓存永不淘汰，且失败路径会把成功的网络响应变成错误；addAll 对任一过期 URL 即整体 reject 并回 ok:false — rxdb-admin-template/packages/collaboration/public/collaboration-sw.js:1
- 证据：CACHE 常量固定为 'admin-collaboration-shell-v1'，activate 只做 clients.claim()、没有任何 caches.delete/版本迁移；message 处理器用 cache.addAll([...Set([shell, ...urls])]) 整体写入；fetch 处理器在 try 里 cache.put 成功后返回响应，put 失败走 catch。三个问题：(1) 每次部署产生新的 hash 资产全部永久累积在浏览器 Cache Storage 中，无淘汰机制，长期使用存储持续增长；(2) addAll 是原子操作，页面传来的资产列表里只要有一个过期 URL（旧部署的 404），整批含 shell 一起丢弃并回 ok:false（规范未保证原子回滚，部分条目可能已写入，但 shell 是否写入不保证），离线导航能力静默失效；(3) cache.put 抛错（如配额超限 QuotaExceededError，或响应带 Vary:*）进入 catch 分支，此时网络请求其实已成功，但缓存未命中时 `throw error` 会把成功的导航变成错误页。失败场景：部署多轮后配额耗尽，用户在线上点开 /collaboration，网络 200 但 put 抛 QuotaExceeded → catch 中 cache.match 命中不了从未写进去的 shell → 抛错 → 页面显示网络错误，尽管服务器正常。
- 建议：activate 做版本迁移（删除旧缓存名/条目）；addAll 失败时逐条 fallback（shell 单独写、失败项标记）；catch 分支区分「网络失败」与「仅缓存失败」（后者照常返回网络响应）；补配额超限用例。

### [minor] window() 多页续读分支（limit ≥ readPageSize）无任何测试 — rxdb-admin-template/packages/collaboration/src/reader.ts:482
- 证据：window() 的循环只在 `page.length === wanted && found.length <= limit` 时继续，而 wanted 被 readPageSize=500 封顶，因此第二次迭代（seq lt 游标续读、earlier 的最终计算）只有在 limit ≥ 500 且视图有 ≥500 行时才执行；单测 reader.spec.ts 的 memorySource 夹具窗口都是 2/50 级（成员夹具 503 行只走 all() 不走 window()），集成侧 reads.testing.ts 虽然把窗口传成 readPageSize，但所有集成/黄金套件 fixture 都没有 >500 行的任务/PR/通知（grep 确认）。这个分支是「窗口外还有更早内容」判定与 keyset 游标（`seq: { lt: Number(last.seq) }`）的唯一实现路径，完全无测试，违反 TDD 铁律。失败场景：真实团队任务数超过 500 时，若该分支存在游标或 earlier 计算错误（例如 seq 重复时 lt 游标跳行、或 earlier 少算一页），CI 全绿但团队页窗口静默缺失/错标，且回归无从发现。
- 建议：补单测：夹具造 >500 行任务，断言两页游标连续、earlier 判定正确、无重复/漏行。

### [minor] activeBlockers 对被移除/失权成员的要求修改不失效，与批准的代次校验不对称，小团队可能永久卡死合并 — rxdb-admin-template/packages/collaboration/src/approval.ts:19
- 证据：activeBlockers 只按 prId 过滤，任何一条 request_changes 都无条件计入阻塞意见，既不校验成员仍 active、generation 与当前一致，也不校验仍有 review 权限；而 validApproval（approval.ts:31-46）要求 member.active、member.generation === review.generation 且 permissions 含 review——授权代次变化后旧批准作废，旧阻塞意见却永远有效，两条规则不对称。撤销阻塞意见的 dismiss 命令要求操作者同时具备 manage 与 review（server/governance.ts:116-117 连续两次 authorize），被移除的成员无法撤销自己的阻塞意见；membership 只守护「最后一名 manage」（server/membership.ts:33-39），允许管理员把自己的 review 权限撤掉或把提出阻塞意见的审阅者移除，此时该阻塞意见没有任何人能撤销。失败场景：审阅者 B 对候选要求修改后被移除或 review 权限被收回（generation+1），B 的阻塞意见永远保留，合并被「存在未解除的要求修改」拒绝；若团队其余成员无人同时具备 manage+review（例如只剩 manage-only 的管理员），该 PR 永久无法合并。阻塞意见跨候选、跨策略保留是引擎测试明确认可的设计（engine.spec:202），但成员被移除/权限被收回这一维度没有任何对应的失效规则，也未看到任何测试覆盖该场景；若属有意设计，至少应记录这一不对称及其解锁路径。
- 建议：明确规则并落测试：要么 activeBlockers 与 validApproval 同款校验（失权成员的旧阻塞意见失效/可被管理员清除），要么在文档与测试中记录「dismiss 需 manage+review」的解锁路径；补「审阅者被移除后合并被永久卡死」用例后修复。

### [minor] admin_commit_exchange 每页都从头完整走一遍第一父链，批量追平的总扫描量随链长平方增长 — rxdb-admin-template/supabase/migrations/202611180002_exchange_commits.sql:193
- 证据：mainline/side/known 三个递归 CTE 没有任何深度或行数下推：每次分页调用都从分支头沿第一父链一直走到 known 边界，numbered/page 再对全部剩余提交开窗计算，而每页只返回 p_limit 个提交。客户端落后 n 个提交、页大小 k 时，追平全部页面共扫描约 n²/(2k) 行；直接推送空间每次推送都追加一个合并提交，链可以很长。同文件的 admin_commit_history 已有 chain.depth < least(p_limit, 101) 的深度上限，exchange 没有同类防护。失败场景：活跃空间的旧设备/新设备首次全量追赶时，每页查询的 CTE 物化量随剩余链长线性增大，总耗时平方增长，最坏表现为同步卡顿与数据库 CPU 尖峰。
- 建议：对 mainline/known 递归加深度下推（如 known 边界已给定时按需截断、或为链加物化缓存）；补长链追赶的耗时/扫描量用例。

### [minor] exchange 的分组分页只在 3 提交链、limit=1 上验证，多组合并链的翻页逻辑没有用例 — rxdb-admin-template/packages/collaboration/src/server/read-projections.integration.spec.ts:486
- 证据：该用例的链只有 baseline + 1 个 normal + 1 个 merge，仅验证了 limit=1 时第一页含 root、more=true、第二页含余下两条。180002 里最复杂的窗口逻辑——through_group 的累计计数与 min(through_group) 取整组、side_group 按 max(owner) 归组、side 链按 max(step) 保证父先于子——没有任何多组场景覆盖：多个合并组同页或跨页边界、单组规模超过页上限且侧枝多于一条、最后一组恰好填满分支时 more 的取值、p_limit 恰等于组累计大小时的分页等。失败场景：组边界条件写错（例如等号归属、max/min 方向）只会在多组合并链上表现为跨页丢提交或重复下发，现有真库测试发现不了。
- 建议：补多组合并链（≥2 个合并组、含侧枝）在多种 limit（1、组大小-1、恰等组大小）下的全量翻页断言：无重复、无遗漏、more 取值正确。

## nit

- rxdb-admin-template/packages/collaboration/src/client/team-tasks.ts:191 — commit() 每次重试重新生成 operationId，违反平台「同一次逻辑提交的重试必须带同一个值」契约（当前本地事务下冲突路径未落库、实际触发路径不存在；低成本修法是循环外生成一次）。
- rxdb-admin-template/packages/collaboration/src/client/workspace-feed.spec.ts:109 — Presence 白名单对 userId 只查字符串类型，与实现声明「与命令里的标识同一规则」不符（spec 应补 userId 形状不合规用例，实现把 userId 纳入 identifier 校验）。
- rxdb-admin-template/packages/collaboration/src/server/golden.spec.ts:27 — golden 用例靠 describe 级共享 totals 跨 40 个 it.each 种子累加、由最后一个独立 it 断言覆盖率：种子失败时覆盖率断言照常通过会掩盖回归（-t 单跑假红仅发生在过滤词同时命中覆盖率用例时）；建议 totals 汇总并入同一测试或按实际执行的种子数断言。
- rxdb-admin-template/packages/collaboration/src/server/main.ts:9 — 优雅停机无强制时限（close 等所有在途请求，期间无超时强杀、pool.end 可能执行不到且 void 吞错）；装配/监听失败绕过注释承诺的脱敏上报直接裸崩（应 closeAllConnections/超时强制退出、启动期 try/catch 走上报器）。
- rxdb-admin-template/packages/collaboration/src/server/bootstrap.ts:41 — Auth 不可达时 getUserById 的 error 被报成 'forbidden'，提示「初始管理员必须已验证」（基础设施故障被误报为账号条件不符；应区分 error 类型给出不同词条）。
- rxdb-admin-template/packages/collaboration/src/server/edge-fixture.ts:41 — exists() 把 EACCES 等非 ENOENT 错误也当作「不存在」，误导包根定位与产物检查（应只对 ENOENT 返回 false、其余错误上抛）。
- rxdb-admin-template/packages/collaboration/src/server/commits.spec.ts:236 — 非法提交链三类场景共用无匹配器的 toThrow()，断言弱（应至少对每条链断言各自的错误码/消息片段，参考本文件第 195-206 行写法）。
- rxdb-admin-template/packages/collaboration/src/derive.ts:158 — lineageOf 父行缺失被报成「提交图不能包含环」，根因被掩盖（应拆成两个 demand 或为缺失行单列文案）。
- rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts:191 — 邀请令牌的 TSDoc 挂在了 fillSettled 上，与所注释的函数不符（应移到 invitationLink 上方）。
- rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts:62 — api/rest/rpc 无条件 response.json()，非 JSON 响应让失败退化为无法定位的错误（应对齐 deployed-rls.spec.ts:108-110 的 response.text() + 守卫式 JSON.parse）。
- rxdb-admin-template/packages/collaboration/scripts/deployed-fixtures.mjs:81 — 夹具 server.listen 无 'error' 监听，端口被占时以裸未捕获异常崩溃（browser-server.mjs 同病；应补监听给出「夹具端口被占用」的可读错误）。
- rxdb-admin-template/packages/collaboration/scripts/deno-identity.mjs:39 — Deno.test 注册不带超时，挂起的用例会让 deno test 永久挂起（test-deno 仅本地目标未接 CI；应传 timeout 选项或驱动里包一层 Promise.race）。
- rxdb-admin-template/packages/collaboration/vitest.integration.config.mts:2 — 集成测试配置未设 root/cacheDir，会在包目录内创建 node_modules/.vite 残留（应与单元配置一样显式声明 root 与仓库级 cacheDir）。
- rxdb-admin-template/supabase/migrations/202611180003_audit_archive.sql:32 — 迁移头声称可独立重跑，但 REVOKE 引用 admin_collaboration 角色，独立应用会报 role does not exist（应修正注释或改为容错写法）。
- rxdb-admin-template/supabase/migrations/202611170002_workspace_tables.sql:238 — 版本行注释称客户端经 Realtime 订阅变化，已被 170004 的 Broadcast 方案取代（应改为指向 Broadcast 方案或标注已被取代）。
- rxdb-admin-template/packages/collaboration/src/client/commit-history.ts:53 — 头变化后，旧头的第一页在途请求仍会把过期条目写回 entries 并触发一次多余重绘（first() 缺 loadEarlier 同款的槽位身份校验；应补槽位校验）。
- rxdb-admin-template/packages/collaboration/src/server/handler.spec.ts:157 — 体积上限测试的断言是纯否定式：500 内部错误同样通过，标题宣称的大提交场景从未真正执行（应改为正向断言 error:'invalid' 并补真实大提交上传用例）。
- rxdb-admin-template/packages/collaboration/src/server/http.ts:21 — collaborationServer 的 TSDoc 写『10 秒 / 60 秒』，实际 requestTimeout 是 120 秒，与代码和测试断言不符（应改为 120 秒；与 http.ts:20 的 docs 发现同源）。
- rxdb-admin-template/packages/collaboration/src/server/availability.spec.ts:11 — 错误分类表只测了部分条目：6 个 socket 码、57P02/57P03、connection/conflict 的 retryAfter 均无断言（应补齐剩余条目与 retryAfter 映射用例）。

## REFUTED 抽样（10/18）

1. rxdb-admin-template/packages/collaboration/src/server/discussion.ts:31 — thread 命令的重试（同 operationId 回执重放）在 plan 阶段抛 'not_found'，回执裁决永远走不到。反驳：engine.ts 的 plan（114-124 行）在派发 discussionPlan 之前先查回执（第 117 行 `if (state.receipts[command.operationId]) return { type: 'none' }`），回执重放根本不会执行 discussionPlan→threadGuards；pg-workspace.ts:184-191 与 memory.testing.ts:260-263 的两个实现都把回执行装入 state.receipts，execute（engine.ts:143-144）对已有回执直接返回原结果，且 split-state.spec.ts:159-178 已精确覆盖「有回执的重试不加载 PR/任务行、返回原结果」的机制——发现所述失败场景不可能发生。
2. rxdb-admin-template/packages/collaboration/src/server/http.ts:58 — 慢请求触发 408 后 writeHead 抛 ERR_HTTP_HEADERS_SENT，未处理拒绝击穿 Node 进程（远程可触发 DoS）。反驳：Node 26 内嵌源码显示 requestTimeout 到期走 socketOnError，在 `!this._httpMessage || !this._httpMessage._headerSent` 守卫下把预构造的原始 408 字节直接写到 socket、完全绕过 ServerResponse，_headerSent 永不被置位；本地忠实复刻实测「serve completed without throwing」、进程存活。残余仅 spec 缺少慢客户端行为覆盖这一测试盲区（nit 级）。
3. rxdb-admin-template/packages/collaboration/src/client/team-tasks.ts:502 — pull() 无循环上限，more:true 且本页为空时把 undefined 推进 known，可能死循环卡死串行动作队列。反驳：空数组时 `page.commits[-1].commitId` 立即抛 TypeError，undefined 不会进 known；pull 拒绝也不会永久挂起队列（exclusive() 吞拒绝、perform 捕获后提示用户，有逃生口）。真实残余是契约违约时以裸 TypeError 而非干净 demand 报错、无页数上限，为 minor 级健壮性缺口（已按 minor 收录）。
4. rxdb-admin-template/packages/collaboration/src/client/form-drafts.ts:85 — 草稿键是「标签:同标签控件序号」，列表行增删后草稿会错位绑定到别的行。反驳：全仓逐一核对 data-form-key 赋值（仅 9 处 + elements.ts 的 4 个 helper），每个标签都内嵌稳定身份（thread.id、comment.id、conflict.key、member.id 等），没有任何两个同时渲染的控件共享标签，key() 的序号恒为 :0，行序变化不会把草稿挪到别的行。剩余真实成分只是「位置序号是潜在脆弱设计」，严重度应降为 nit。
5. rxdb-admin-template/packages/collaboration/src/client/workspace-feed.ts:134 — track/removeChannel 的 Promise 被 void 丢弃，频道在订阅回调与上报之间被关闭时产生未处理拒绝。反驳：按锁定的 @supabase/realtime-js 2.119.2 + @supabase/phoenix 0.4.5 源码，presence track 的 ok/error/timeout 三个 receive 钩子全部 resolve；唯一 reject 路径（joinedOnce===false 同步抛）在 report()/view() 的 SUBSCRIBED 门控下不可达，removeChannel 同理从不抛错。仅剩「防御性接 catch」的风格建议，不构成 correctness 缺陷。
6. rxdb-admin-template/packages/collaboration/src/server/tasks.ts:158 — fork 提交链里新旧提交交错时，后续新提交按缺少中间已存在提交变更的父内容核对。反驳：提交内容指纹包含 parentIds（change-unit.ts:283-293），交错链中已存在提交 c 声明的父必为新建提交 b，与存储父不同即指纹不同，在到达 d 的 applyVerified 之前就以「相同提交 ID 不能修改内容或作者」或 verifyFingerprints 拒绝；任何现存提交出现在新提交之后都构成父链矛盾，不存在可到达 stale-baseline 校验的合法或恶意链。建议的显式校验只是冗余加固。
7. rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts:1498 — waitForResponse 可能被早先视图切换的在途响应提前满足，时序保证未真正落实。反驳：页签切换是纯客户端重绘（chooseView 只执行 view=next; render()）不发起网络读取；「数据 PR」视图唯一的服务端读取 prDetail 只读四张表、URL 不含 admin_workspaces；唯一在途的 admin_workspaces 读取在 1493-1495 行断言通过前必然已全部完成，1498 行注册时不存在在途响应；断线补齐的 version() 读取只在 1500 行 socket.close 之后发出，1498 行先注册正是捕获它的必要顺序。
8. rxdb-admin-template/supabase/migrations/202611180002_exchange_commits.sql:236 — exchange 的 head 可为 null，但 TS 模型 CommitExchangePage.head 声明为 string。反驳：TS 已分层建模——原始响应类型 ExchangeRows.head 就是 string | null（reader.ts:131-135），唯一生产消费方 exchange() 在构造模型之前 demand(found.head !== null, 'not_found')（reader.ts:417），demand 是断言函数，模型描述的是守卫之后的形状；运行时缺失分支得到的是带类型码的 CollaborationError('not_found') 而非 null。改 head: string | null 反而破坏守卫后的不变式。
9. rxdb-admin-template/supabase/migrations/202611180002_exchange_commits.sql:143 — admin_commit_history 的 SQL 页上限 101 与客户端契约 historyPageSize.maximum=100 不一致。反驳：derive.ts:330 为 historyPage 显式传 limit + 1 做探测（doc 注明「多读一个判断是否还有更早的」），SQL 收到的最大合法值是 101；若改成 100，limit=100 且分支还有更多提交时探测请求被截回 100，derive.ts:332 的 commits.length > limit 判不出还有下一页、末页被静默吞掉——101 是承重的，不是废码。客户端可见的「每页最多 100」由 derive.ts:331 slice(0, limit) 保证。
10. rxdb-admin-template/packages/collaboration/src/client/records-view.ts:26 — cellText 关联解析用裸下标 records[value]：原型成员名（toString/constructor 等）显示成函数源码而非「—」。反驳：value='toString' 时 model.entity(undefined) 返回 undefined 不崩溃，titleOf 恒返回 String(id)，回退路径 displayValue 对关联字段原样返回字符串，两条路径输出逐字节相同（都是 'toString'），单元格显示与悬空引用的设计显示完全一致，不存在任何可观察缺陷。仅属风格不一致（应用 rowAt）。

其余 8 条 REFUTED 仅计数：account-menu.ts:72（词典词条均经 tx()、messages.ts 已有词条）、account-menu.ts:101（failure 在 logout() 之前已清空、所述场景不可复现）、playwright.config.ts:40（空串会被 deployed-fixtures.mjs 的 required() 先行抛错、webServer 启动即失败不空等 60 秒；真正边界是空白串）、store.ts:7（再导出被 pg-store.ts:14 与 merge-inputs.ts:15 两个生产文件消费，且无文档再导出是包内既定惯例）、team-exchange.integration.spec.ts:49（该 spec 被默认 test 目标 exclude、test-integration 目标不进 test-all 与 CI；README 已文档化 Docker 依赖）、resolution-input.ts:12（服务端 mergeRecords 的 assertFields 拒绝对象/数组并抛「字段值格式错误」，不存在静默丢弃路径）、task-view.ts:114（messages.ts:215-217 有裸键词条 空/有/无，grep 漏了无引号写法；messages.spec.ts 扫描门禁佐证）、read-projections.integration.spec.ts:423（repository.integration.spec.ts 在真库上 replayHistory 已端到端钉住四个 SQL 函数的键名/边界/排序；残余仅逐键逐列字面断言属 nit）。
# 二、其余代码评审（三框架应用、packages、脚本、部署）

**统计：CONFIRMED 55 条（critical 0、major 1、minor 45、nit 9）、REFUTED 6 条、UNCERTAIN 1 条（UNCERTAIN 明细不在本批次输入中）。**

## critical（0 条）

无。

## major（1 条）

### [major] 不可编译查询进入 search() 后 firstValueFrom 永不结算，面板 loading 永久挂起并泄漏订阅 — rxdb-admin-template/apps/react/src/app/shell/record-search.ts:39
- 证据：命令面板对原始查询长度 ≥ minQueryLength(1) 就调用 search()；单空格 ' ' 会被 setQuery 的 query.trim()（packages/rxdb-admin/src/palette/controller.ts:230）过滤，但 '-'、'。'、'!'、零宽空格 U+200B 等 trim 不掉的不可编译查询会到达。真实搜索状态机（packages/rxdb-plugin-search/src/core/search-handle.ts 的 runQuery）对不可编译查询走短路：tokenizeQuery 返回 null → compile 返回 null → isSearchableQuery false → sm.clear() 打回 'idle' 后直接 return；state$ 是 BehaviorSubject 派生 + distinctUntilChanged 的流（search-state.ts），idle→idle 无任何发射。第 39 行 filter 排除 'idle' 与 'loading'，firstValueFrom 永不结算：面板 controller 的 #runSearch 用 Promise.all 等待本来源，loading:true 一直挂着，直到用户下一次输入/关闭触发 abort（#cancelSearch 的 abandon → handle.destroy() 完成状态流），挂起的 Promise 才以 EmptyError 被拒、面板恢复；挂起期间 finally 不可达、handle.destroy() 不执行，句柄创建时注册的数据变更直通重查订阅（plugin.ts:432 subscribeDataChanges 绑定实体事件通道）每次空白查询永久泄漏一个活订阅。现有 record-search.spec.ts 用假句柄（setQuery 总是结算或停在 loading），未复现真实状态机的 idle 短路路径，故未被测试覆盖。
- 建议：在 filter 中把 'empty' 与 'idle' 的判定改为直接读取状态机快照（把 setQuery 后的 idle 视为可达终态），或在 setQuery 前用与 isSearchableQuery 相同的编译判定、不可编译直接返回 []；并确保 finally 始终执行 handle.destroy()，同时补一条真实状态机 idle 短路路径的用例。

## minor（45 条）

### [minor] 外层 catchError 让活动流在一次性错误后永久终止，仪表盘最近活动区不再恢复 — rxdb-admin-template/apps/angular/src/app/pages/dashboard-activity-source.ts:92
- 证据：observeDashboardActivities 只在最外层（worktreeTableSet$ → findOne 分支查询链）套了 catchError，用 of(activityError(cause)) 替换出错源——发出一次失败状态后流即 complete，dashboardChangeEvents 里登记的三个事件监听随订阅一起被移除，此后 RxDBChange 写入事件不再触发重查，「最近活动」区域永远停留在读取失败，只能离开页面再回来（DashboardContent 重新挂载）恢复。内层读取路径刻意具备这种韧性（spec「查询失败显示错误并保留事件监听」断言失败后 subscription.closed === false、事件监听保留），外层没有同等机制，也没有用例覆盖外层链出错：findOne 或 worktreeTableSet$ 只要有一次瞬时拒绝（分支切换时仓储/工作树状态机报错、适配器断连），整个活查询流就静默死亡。行为由 RxJS 语义确定（catchError → of() → complete）；触发概率中等偏低。
- 建议：把外层链的 catchError 改为保留流存活的恢复机制（如 catchError 后重订阅源流，或用 onErrorResumeNext/retry 回到 worktreeTableSet$ 分支），并补一条「外层查询失败后事件监听保留、后续写入能触发重查」的测试。

### [minor] 连接失败原因不是 Error 实例时被丢弃，与注释承诺及 dashboard 页处理不一致 — rxdb-admin-template/apps/angular/src/app/pages/search-page.ts:103
- 证据：failureMessage computed 只在 cause instanceof Error 时展示 cause.message，否则一律换成通用文案 t('app.searchLoadFailed')，非 Error 的真实原因（字符串、普通对象）被吞掉。这与紧邻注释的承诺矛盾（注释说「失败时只保存原始原因，文案在渲染时按当前语言翻译」——非 Error 原因下用户看不到任何原始信息）；也与同项目 dashboard 页对同一场景的处理不一致（dashboard-page.ts 的 errorMessage 用 String(cause) 兜底，其 spec 明确测试了 connect.mockRejectedValue('disk full') 这种字符串拒绝）。失败场景：db.connect('sqlite-wasm') 以字符串或结构化对象拒绝时，搜索页只显示「搜索页初始化失败，请刷新重试」，具体原因既不在界面也不在可上报信息里。
- 建议：与 dashboard-page.ts 对齐，用 String(cause) 兜底保存非 Error 原因（文案渲染时再按当前语言翻译），并补 spec 覆盖字符串/对象拒绝分支。

### [minor] 跨命名空间事务被 SQL 拆散/丢弃，与自身 JS 参照实现不一致且无测试覆盖 — rxdb-admin-template/apps/angular/src/app/pages/dashboard-activity-query.ts:45
- 证据：SQL 的 member 过滤 `member.namespace = first.namespace` 会把同 transactionId 但跨命名空间（如 assets + planning）的事务拆开：以最新成员为边界行时，较老的另一命名空间成员既不是边界也不落在任何 (lowerId, changeId] 区间里，被静默丢弃（边界行的 range 向下只覆盖同命名空间成员），Dashboard 活动流里该事务只显示部分 count。而本模块声明的参照 oracle `normalizeDashboardChanges`（dashboard-model.ts:115）只按 transactionId 相邻分组、不查命名空间，跨命名空间事务会合成一条。等价性测试（dashboard-activity-query.spec.ts 测试 6 的 2000 行语料）所有行都是 namespace 'assets'（只有被 VALUES 过滤掉的 'other'），该分歧从未被测试触及。当前 app 的单实体保存路径不太可能产生跨命名空间批次，实际可达性低；但工作树 commit / 批量写若跨命名空间，活动计数会少算。
- 建议：SQL 的 member 过滤改为与 JS oracle 同口径（按 transactionId 分组时聚合所有命名空间成员，去掉按 first.namespace 的截断），并在等价性语料中加入混合命名空间事务用例。

### [minor] 查询在途中止（loading）时以 RxJS EmptyError 拒绝，不吞 abort 的调用方看到虚假『搜索失败』 — rxdb-admin-template/apps/vue/src/app/shell/record-search.ts:41
- 证据：abort 监听器（第 37 行）在查询进行中触发时调用 handle.destroy()；rxdb-plugin-search 的 destroy()（core/search-handle.ts:278-287）settlePendingQuery 后调用状态机 sm.destroy() 即 subject.complete()，此时 state$ 最后发射的是被第 39 行 filter 排除的 'loading'/'idle'，firstValueFrom(settled) 在「无值即完成」下以 RxJS 内部 EmptyError 拒绝，search() 整体 reject——拒绝的理由应当是显式的中止，而不是泄漏插件内部错误类型。失败场景：用户在命令面板里快速连续输入，每次新查询都会 abort 上一个仍在 loading 的搜索，该 Promise 一律以 EmptyError 拒绝。当前 @aiao/rxdb-admin 面板在 catch 里用 sequence 守卫吞掉了它（current() 为 false 时不写回），所以今天无用户可见影响。注：本模块 TSDoc（第 16-17 行）承诺的空结果仅限「等待连接期间」被中止（已兑现），在途中止属未覆盖的健壮性缺口而非书面契约违反。
- 建议：在 await settled / await results$ 处捕获 EmptyError 并按 signal.aborted 返回 []（把中止翻译成模块承诺的空结果，不再泄漏插件内部错误类型），并补「loading 途中 abort」用例。

### [minor] 跨命名空间事务的活动计数被 member.namespace = first.namespace 静默截断 — rxdb-admin-template/apps/react/src/app/pages/dashboard-activity-query.ts:45
- 证据：最终 SELECT 的 member 过滤 `WHERE member.branchId = first.branchId AND member.namespace = first.namespace AND (member.namespace, member.entity) IN (VALUES ...)`：事务分组的边界行（该事务在过滤后日志中的最高 id 行）落在哪个命名空间，COUNT(*) 和 GROUP_CONCAT 就只统计该命名空间的成员。若一个事务同时写入 assets.Asset 与 planning.Project（两类都是统计卡覆盖的实体），另一命名空间的行落在 id 区间内但被 `member.namespace = first.namespace` 排除，且它们因 transactionId 连续不会成为新的边界行，于是从最近活动里整体消失——一次跨命名空间事务只显示为一个 count 偏小的活动。这与参照实现 normalizeDashboardChanges（dashboard-model.ts，query.spec.ts 用它做 SQL 等价性对照）不一致：JS 路径按全量过滤行分组、不按命名空间截断。当前 UI 没有批量跨实体写入，实际触发概率低；且 dashboard-activity-query.spec.ts 的混合语料（2000 行）只含 assets 命名空间的实体，未覆盖混合命名空间事务，等价性测试在该缺口上假绿。
- 建议：与 JS 参照实现对齐（按 transactionId 全量分组、聚合所有命名空间成员），并在等价性语料中补跨命名空间事务用例（与 Angular 端同源问题一并修复）。

### [minor] React 端 search 路由 loader 与实体壳重定向分支无单测，Angular/Vue 有 10 条对等覆盖 — rxdb-admin-template/apps/react/src/app/router.tsx:61
- 证据：React 的 /search 路由 loader（router.tsx:57-72，含 db.connect(adapterName) 连接逻辑与 SearchLoadError errorElement）、entity-shell.tsx 的 Navigate 重定向分支（17-23 行）、entity-list-page.tsx 的路由参数变化分支都没有单测：全仓 grep 不到任何 React spec 触及 search-load-failed / loading-fallback / EntityShell 重定向。Angular/Vue 的 page-i18n.spec.ts 用 15 个用例覆盖同等逻辑（「实体页面渲染分支」3 条含重定向与参数跟随、「搜索页连接与结果状态」7 条含连接失败保留原始原因、空消息错误不卡加载、加载更多禁用，合计 10 条对等覆盖），React 的 page-i18n.spec.tsx 只有 5 条且不含这两个 describe。失败场景：改动 React search loader 的连接时序或适配器名判断（或改坏实体壳的首实体重定向），React 端没有任何单测会红，三端同功能只有两端有回归护栏，违反「三框架对称、单端缺失=未完成」；Angular/Vue 对等逻辑已按 TDD 规则配测试，React 缺失。
- 建议：为 React 端补 page-i18n.spec.tsx 中「实体页面渲染分支」与「搜索页连接与结果状态」两个 describe 的对等用例（对齐 Angular/Vue 的 3+7 条），覆盖 loader 连接失败保留原始原因、错误元素渲染与实体壳首实体重定向。

### [minor] 只有 Angular 显式钉死 sqlite-wasm 的 wasmUrl，Vue/React 依赖适配器默认解析 — rxdb-admin-template/apps/angular/src/app/rxdb/setup_rxdb.ts:90
- 证据：Angular 在 setup_rxdb.ts:90 与 team-database.ts:40 把 wasmUrl 显式钉为 new URL('sqlite-wasm/wa-sqlite-async.wasm', document.baseURI).href（配合 angular/project.json 把 wasm 复制到 sqlite-wasm/ 输出目录），且 team-database.spec.ts:139 有对 wasmUrl 的断言；Vue/React 的同名文件（vue/react 的 setup_rxdb.ts:89、team-database.ts:39）不传 wasmUrl，完全依赖 @subframe7536/sqlite-wasm 库的默认 URL 解析。三端对同一运行依赖的解析契约不一致：默认解析与部署形态（base href、子路径托管、静态服务器根）耦合，一旦部署形态变化，Vue/React 的 wasm 404 而 Angular 不受影响（或反之），且只有 Angular 有测试护栏。本检出未安装依赖，无法验证库默认解析的具体方式，但三端配置事实差异与 Angular 单端钉死+断言是确定的。
- 建议：三端统一 wasmUrl 解析契约：要么 Vue/React 也显式传 wasmUrl 并补同款断言，要么 Angular 去掉钉死改回默认解析，并补一条部署形态（子路径托管）下三端 wasm 加载验证。

### [minor] React 把备份/恢复状态机内联在页面里，Angular/Vue 共用 BackupController，逻辑三处维护 — rxdb-admin-template/apps/react/src/app/pages/backup-page.tsx:44
- 证据：React 的 backup-page.tsx 在页面组件里内联实现了备份/恢复状态机（runExclusive 互斥、adapterConnected$ target_busy 检查、恢复后重连的 reconnect 失败分支、restore_incomplete/cleanup_pending 的 needsCleanup 判定，36-111 行）；Angular/Vue 则共用 backup/backup-controller.ts（两端文件逐字节相同），页面只是薄接线。当前三端行为一致（已逐分支比对），但同一份领域逻辑在三处维护、其中一处的结构还不一样：后续对状态机的任何修改（新增 RestoreFailure 分支、改互斥粒度、改 needsCleanup 判定条件）必须同时改三个地方，React 端因结构不同最易遗漏或改出偏差；同时页面级行为（恢复期间禁用备份按钮与文件输入、重复选择不二次触发、清理失败保留入口）只有 React 有 backup-page.spec.tsx 单测，Angular/Vue 的页面接线没有单测（只有 controller 级测试）。失败场景：改 BackupController 加新失败分支时只改了 Angular/Vue 两份，React 页面对该错误码的展示/清理入口行为悄悄分叉。
- 建议：把 React 页面内联的状态机抽到与 Angular/Vue 共用的 controller（React 侧用 hook 薄封装），三端共用一份实现；并为 Angular/Vue 的页面接线补对等的页面级单测。

### [minor] 模拟认证服务无错误兜底，畸形请求直接崩掉整个 e2e 服务器进程 — rxdb-admin-template/apps/react-e2e/auth/e2e-auth-server.mjs:119
- 证据：handler 是裸 async 函数，内部 await body(request) 的 JSON.parse（第 111 行）与静态服务的 decodeURIComponent(url.pathname)（第 140 行）都可能抛错，全文件没有任何 try/catch 或 error 处理；Node 对未捕获 rejection 的默认行为是终止进程。这是三端共用的认证服务（React/Vue 经 vite preview 代理、Angular 直接同源），任何一次畸形请求（非 JSON body 的 POST /auth/v1/verify 或 /auth/v1/token、非法百分号编码的路径）不是返回 4xx，而是让服务器整个退出。失败场景：某 app 客户端发来一次坏 body/坏编码的请求，正在并行运行的三套 e2e 同时失去认证与 /rest/v1 后端，产生与代码无关的级联失败。触发概率低（当前只有 supabase-js 调它、总是发合法 JSON），但崩溃面大。
- 建议：给 handler 包统一 try/catch（或 error 中间件），把解析/解码错误转成 400 响应而不是让进程退出，并补一条「发畸形请求后服务器仍存活」的用例。

### [minor] 三端同一套 spec 的 CI 超时预算不一致，angular/vue 只有 react 的一半 — rxdb-admin-template/apps/angular-e2e/e2e.config.ts:28
- 证据：react-e2e 在 CI 下 actionTimeout: 20000 / navigationTimeout: 30000、本地 10000/15000；angular-e2e 与 vue-e2e 不区分环境，恒为 10000/15000。三端跑的是同一份 spec（testDir 都指向 react-e2e/src）、同一批 CI runner；react 侧刻意给 CI 留 2 倍预算说明慢机是常态（本仓库已记录多起 CI 慢机时序竞态事故），angular/vue 在同样慢的机器上只有一半预算。失败场景：CI 慢机上 angular/vue 的同一用例在 10s actionTimeout 内点不中动态渲染的元素而失败，而 react 侧同样用例因 20s 预算通过，形成「只有 angular/vue 红」的误导性信号。
- 建议：把 angular-e2e/vue-e2e 的 actionTimeout/navigationTimeout 改成与 react-e2e 相同的按环境区分配置（CI 20000/30000、本地 10000/15000）。

### [minor] expectActionIcon 的 expect.poll 回调会抛错，撞上画布重建即判挂不重试 — rxdb-admin-template/apps/react-e2e/src/e2e-utils.ts:94
- 证据：expect.poll(async () => findActionIcon(...)) 中 findActionIcon 在 canvas 已存在但 __vtable__ 尚未挂载（TypeError）、或 actions 列缺失（'表格没有操作列'）时直接 throw。本项目已实证 expect.poll 的取值函数抛错不重试（见 CI e2e 守卫竞态事故记录），一次抛错即失败；util 自己的注释承认路由切换时会读到「已销毁的表格实例」，导航刚完成时画布重建正是这种瞬态窗口。失败场景：CI 慢机上导航后立即调用 expectActionIcon（如 backup-restore AC#2 点完菜单链接马上取 view-action 图标），轮询首拍撞上画布重建 → 本可通过重试通过的用例直接挂掉。置信度中低（多数调用方先经 expectListHasRows 等记录轮询，瞬态窗口较窄）。
- 建议：把回调内改成捕获 TypeError/'表格没有操作列' 后返回 undefined（让 poll 继续重试），并约定断言前先经 expectListHasRows 等记录轮询稳定表格实例。

### [minor] react-e2e 没有显式 lint 目标，零警告门禁三端不对称 — rxdb-admin-template/apps/react-e2e/project.json:8
- 证据：angular-e2e / vue-e2e 的 project.json 都显式定义 `lint: eslint . --max-warnings=0` 落实「零 ESLint 警告」铁律；react-e2e 只有被 @nx/eslint 推断的 lint 目标（不携带 --max-warnings=0 旗标），而 3500 行的 spec 主体恰好全部在 react-e2e/src 里。同一套共享 spec 在 react 侧出现 warning 不会让 lint 红，同样的代码若进入 angular/vue 的 lint 范围则红，门禁按项目不一致；react-e2e 是最大的 spec 资产，正是最需要零警告约束的地方。失败场景：提交一个带 eslint warning 的 spec 改动，CI lint 仍绿，违背铁律并留下告警债。未发现 CI 在别处的补偿配置。
- 建议：在 react-e2e/project.json 显式补 `lint: eslint . --max-warnings=0` 目标，与 angular-e2e/vue-e2e 对齐。

### [minor] 英文界面断言中文默认值「在用」，钉死了未本地化的默认数据 — rxdb-admin-template/apps/react-e2e/src/i18n.spec.ts:202
- 证据：测试在切换到 English 后（菜单 'Assets'、按钮 '+ New'、分组 'Name'/'Category'/'Status' 全为英文）断言 Status 文本框的值是中文 '在用'；该默认值来自三端 asset-entities.ts 的 `default: '在用'`（模型默认值，不是用户数据）。英文用户新建资产时表单里出现中文默认值，是产品 i18n 缺口；spec 把它当作期望行为钉死——后续要把默认值本地化必须先改测试，测试从回归门禁变成阻碍；若确实是有意设计（默认值是「数据」不参与翻译），测试与模型处都没有注释说明意图，评审无法区分。失败场景：英文用户新建资产看到默认「在用」；产品侧想修复时被此断言挡住，或评审误以为这是有意的设计。
- 建议：与产品确认默认值意图：若默认值应参与翻译则改为语言无关代码值并在展示层本地化、同步更新该断言；若是有意设计则在模型与测试处补注释说明。

### [minor] checkLink 对含裸 % 的链接目标 decodeURI 抛 URIError，整个门禁以未处理异常崩溃 — rxdb-admin-template/scripts/check-requirements.mjs:290
- 证据：checkLink 中 decodeURI(raw).split('#') 没有任何 try/catch：decodeURI 遇到非法的百分号序列（如 [x](50%.md)、[x](a%b.md) 中 % 后不是两位十六进制）会直接抛 URIError。该异常从 checkLinks → checkRequirements → main() 一路传播，main 没有捕获，最终是顶层 await 的 unhandled rejection——门禁虽仍然失败（不会假绿），但 CI 报告变成一段裸堆栈，其余全部校验结果（AC、依赖环、状态漂移等）一并丢失，作者无法定位真正的问题。已用 node 验证 decodeURI('50%.md') 与 decodeURI('%zz.md') 均抛 URIError；requirements 目录当前没有此类链接，spec 也没有覆盖这个分支。
- 建议：在 checkLink 里包 try/catch，把 decodeURI 抛错的链接按「链接目标无效」记入 errors（而不是抛出），并补一条含裸 % 链接的 spec 用例。

### [minor] parseArgs 对 --artifact 缺值不校验，push undefined 后在 path.resolve 处抛原始 TypeError — rxdb-admin-template/scripts/check-secrets.mjs:135
- 证据：`else if (argv[i] === '--artifact') options.artifacts.push(argv[(i += 1)]);` 不检查后续元素是否存在：--artifact 出现在参数末尾时 push 的是 undefined，随后 main 里 path.resolve(cwd, dir) 抛 `The "paths[0]" argument must be of type string` 的裸 TypeError；--artifact --tracked 则把 --tracked 当成目录名吞掉，得到误导性的「产物目录不存在：--tracked」。失败场景是用户手滑少写一个参数，得到的是一段无法理解的堆栈而不是「--artifact 需要一个目录」的提示。spec 只测了未知参数与目录不存在，未覆盖缺值分支。
- 建议：parseArgs 里校验 --artifact 后必有一个非 -- 开头的值，缺失时报「--artifact 需要一个目录」的明确错误，并补缺值分支的 spec。

### [minor] collectDocuments 静默跳过「无 frontmatter 且无任何索引链接」的故事文件，故事可无告警地消失 — rxdb-admin-template/scripts/check-requirements.mjs:92
- 证据：collectDocuments 的过滤条件要求故事文件满足四项之一：以 --- 开头（有 frontmatter）、被其他文档链接（declared）、含「# 用户故事」标题、或是 epic 文件名。一个 ADMIN-US-\d{3}-*.md 故事文件如果 frontmatter 丢失且同时被从 epic 故事清单/status-overview 索引/roadmap 中移除（例如一次坏合并或半完成的手工编辑），该文件被整体跳过——不报任何错误，counts.total 随之缩小，若把 README 的 N/M 也改成一致数字，门禁全绿，这条需求在无人察觉的情况下退出追踪。现有 fixture 测试只豁免了「被链接的」无 frontmatter 证据文件（ADMIN-US-001-evidence.md），说明规则本意是「无 frontmatter 必须有引用」，但对「文件名匹配故事编号模式、既不解析也不被引用」的文件没有一条兜底错误。
- 建议：对匹配 `^ADMIN-US-\d{3}-` 却既未收集又未被 declared 的文件报错（区别于 evidence 文件的豁免规则），并补对应 fixture 测试。

### [minor] --steps 参数不校验：缺值直接崩溃、非法值比对陈旧发布记录 — rxdb-admin-template/deploy/scripts/failure-drill.mjs:18
- 证据：process.argv[index + 1].split(',').map(Number) —— --steps 后面没有值时 undefined.split 抛 TypeError（报错信息与参数无关）；值为 0、9、2.5、NaN 时不校验，deploy-local.mjs 的 parseFailStep 会在写入发布记录之前就退出，于是第 30 行 readRecords(deploymentsFile)).at(-1) 拿到的是上一次部署的陈旧记录，attemptedRelease、recordedFailedStep、laterStepsSkipped、error 全部比对到无关数据上，drill 结果 JSON 里写的是误导性的发布 ID 与步骤状态。演练脚本的输出是 AC#2 的验收证据（collect-evidence 会把它收进 ac2-failure-drill.json），陈旧记录比对会让证据内容与真实执行不符。失败场景：`pnpm nx run rxdb-admin-template:failure-drill -- --steps 9` —— deploy-local 立即退出且不追加记录，drill 用上一次的 released 记录（failedStep=null）做检查，报告的 attemptedRelease 是上一次发布，虽然最终 ❌ 退出但证据里记录的不是本次演练的发布。置信度高。
- 建议：解析 --steps 时校验：缺值报「--steps 需要一个步骤号」，值必须是 deploy-local 认可的合法步骤（数字、范围内），非法值在读取记录之前就报错退出，并补这些分支的 spec。

### [minor] OTP 有效期调短在 try 之前，改成功后等健康超时则永不恢复 — rxdb-admin-template/deploy/scripts/e2e-deployed.mjs:84
- 证据：第 84 行 `if (otpSeconds) await setOtpExpiry(secrets, functions ?? 'none', otpSeconds)` 在 try 块之前执行；setOtpExpiry 内部先 `compose up -d --no-deps --force-recreate --wait auth`（这一步已经把 AUTH_MAILER_OTP_EXP 改成短秒数并重建了 auth 容器），再 waitFor('Auth 可用', …, timeoutMs: 60_000)。若容器重建成功但 60 秒内健康检查没有恢复（本机负载高、Auth 启动慢），setOtpExpiry 抛错且发生在 try 之前，第 102 行 finally 里的恢复逻辑（setOtpExpiry(…, 3600) 与删账号）根本不会执行。失败场景：`e2e-local -- --otp 30` 时 Auth 容器冷启动超过 60 秒 → 脚本报错退出，但 auth 容器带着 30 秒的 OTP 有效期继续运行，后续任何跑 e2e/登录的操作（包括不带 --otp 的 e2e-local 与部署验收）都受短有效期影响，且没有提示。置信度高。
- 建议：把初始 setOtpExpiry 移进 try（finally 已按 otpSeconds 判断，逻辑可复用），或在其后加 catch 恢复默认有效期。

### [minor] --to 给了但缺值时静默回滚到上一版，未执行用户指定的目标 — rxdb-admin-template/deploy/scripts/rollback-local.mjs:29
- 证据：`const requested = args.includes('--to') ? args[args.indexOf('--to') + 1] : undefined;` —— 用户输入 rollback-local --to（漏了值）时 requested 为 undefined，第 33 行 `requested ?? previousRelease(records, current)` 静默落到「回滚到上一版」的默认行为。用户显式写了 --to 表明要指定目标，参数缺失是输入错误，应当报错（与脚本对非法发布 ID 的严格报错风格一致），而不是执行一个用户没有指定的回滚。失败场景：操作者想回滚到某个特定发布但命令行漏粘了 ID，脚本对上一版执行了回滚，操作者看到输出才发现回滚的不是目标版本；虽然回滚动作本身安全（目标仍可通过再次 --to 修正），但「显式请求被静默替换成另一个动作」在回滚工具里不该发生。置信度高。
- 建议：检测到 --to 存在但无值时立即报错退出（提示「--to 需要一个发布 ID」），不落入默认回滚分支。

### [minor] Realtime WebSocket 经 Kong 走 60s 默认读超时，后台标签页心跳节流会断连 — rxdb-admin-template/deploy/local/kong.template.yml:95
- 证据：realtime-v1-ws 路由（第 95～104 行）没有设置 read_timeout/write_timeout，docker-compose.yml 的 kong 服务（第 277～278 行）也只覆盖了 proxy_buffer 相关指令，因此该 WebSocket 连接沿用 Kong/nginx 默认的 proxy_read_timeout=60s：nginx 对升级后的连接按「两次读帧之间的间隔」计时。Realtime JS 客户端的 Phoenix 心跳默认 30s 一次，前台正常运行时不会触顶；但浏览器对后台标签页做计时器节流（Chrome 后台约 1 分钟一次唤醒），心跳可能延迟超过 60s，Kong 届时主动断开连接——客户端自动重连期间 Presence 状态与订阅短暂丢失。作者对同类问题是有意识的（第 117～118 行特意给 functions-v1 加了 read_timeout: 150000 并注释「网关默认 60 秒读超时会先于函数断开」），但 WS 路由漏了同样的处理；supabase 官方自托管模板为此把 KONG_NGINX_PROXY_PROXY_READ_TIMEOUT / SEND_TIMEOUT 设为 3600s。置信度：60s 默认值与心跳机制确定；触发场景（节流后台标签页）未在本栈实测，且客户端自动重连会缓解。
- 建议：给 realtime 两个 WS 路由加 read_timeout/write_timeout（如 3600000），或给 kong 服务加对应 KONG_NGINX_PROXY_* 环境变量，与 functions-v1 的现有处理保持一致。

### [minor] GET /events 全量解析，单行损坏即整体 500；errors.jsonl 无轮转无上限 — rxdb-admin-template/deploy/local/collector/index.ts:24
- 证据：events() 对 errors.jsonl 的每一行无条件 JSON.parse：只要出现一行损坏（栈被硬杀时 append 撕裂写——writeTextFile 对几 KB 的字符串是单次 write 系统调用，概率很低；或宿主机上人工编辑/截断 .state/monitor/errors.jsonl），整个 GET /events 就返回 500，monitor-drill 与验收脚本读该端点时会被误导为收集器故障而不是单条数据损坏。另外该文件只追加不轮转、无大小上限，长期运行的本地栈会让它无限增长，且 /events 每次都把整份文件读进内存。两点对本地预演栈影响都有限，触发概率低，置信度中低。
- 建议：parse 失败的行跳过（或单独记录到错误日志），并给 /events 加行数/字节上限（如只返回最近 N 行）。

### [minor] netDeltaOf 注释声称对空补丁「当场抛」，代码却静默当作零差异返回 — packages/rxdb-plugin-working-tree/src/working-tree/projection-actions.ts:209
- 证据：第 202 行的 @remarks 明确写道：UPDATE 行「真读到一份空补丁，说明历史单元本身已经坏了——当场抛，而不是把它静默当成『这一行没有差异』」。但实现（204-209 行）没有任何这类守卫：fields 直接由 Object.keys(patch) 推出，当 patch 是 {}（空对象）时 fields.length === 0，函数返回 []——这正是注释说被拒绝的「静默当成没有差异」行为。只有 patch === null 时才会抛，而且那是 Object.keys(null) 的意外 TypeError，不是注释声称的刻意损坏诊断。注释承诺的损坏检测在空对象场景并不存在。可达性偏低（foldPatch 对 update 行保证产出非空对象补丁，今天没有调用方能喂进空补丁）。
- 建议：按同文件 escalation-check 复查结论处理：不加「当场抛」守卫（空补丁无法与合法归零 patch=inversePatch 区分，抛会误伤 US-307 US1-AC7 合法语义），改为修正注释措辞说明该行为，并补空补丁与归零形态的测试钉住现状。

### [minor] restore 把整条重放路径的 ChangeSet 读两遍：预检一遍、撤销单元一遍，2N 次顺序查询 — packages/rxdb-plugin-working-tree/src/working-tree/restore-command.ts:246
- 证据：restoreWorkingTree 先调 findFirstReplayIncompatibility(executor, codec, path)（531 行），restore-precheck.ts 对路径上每个提交各发一次 find 查询读全部 ChangeSet；随后 readUnitsToUndo（246 行）再对同一批提交各发一次查询、并逐行 decode+encode。恢复到 N 步之前的祖先要 2N 次顺序查询，且都在 CAS 写之前；main 上的 v1 路径是预检 N+1 次查询 + 只读目标节点一次（共 N+2）。两遍读的是同一批行，可以合并成一遍（读单元的同时做实体可解析性检查），把查询次数砍半。对很深的历史（数百提交）恢复延迟随路径长度线性翻倍。置信度高（代码如读），因典型路径短、且这是写前的只读代价，定 minor。
- 建议：把预检与 readUnitsToUndo 合并为一遍遍历：读 ChangeSet 的同时做实体可解析性检查，把 2N 次查询降为 N 次（对齐 v1 路径的 N+2 量级）。

### [minor] 导入的 dirty 判定只信 entryCount 冗余列，与 discard 的实际行数口径不一致 — packages/rxdb-plugin-working-tree/src/working-tree/import-command.ts:787
- 证据：importWorkingTreeCommits 用 state.entryCount !== 0 判脏，而同一包内 discard-command.ts 的 TSDoc 明说 entryCount 冗余列可能与实际条目行分岔，discard 因此特意按实际行数（readBranchEntries）判定并把冗余列收敛回真实值；专守这个分岔的 assertWorkingTreeEntryCountIntact（status.ts）由 conformance 套件与写路径调用，import 既不跑它也不读实际条目行。若 entryCount 停在 0 而条目实际存在（正是该不变量预期过的损坏形态），前像核对只验证批次碰到的行，与本地未提交编辑不相交的行会全部通过：HEAD 快进、baseHeadCommitId 挪到新头之后，残留条目描述的仍是旧基准上的编辑，之后 commit()/discard() 都在错的基线上操作，本地草稿被静默并入服务端历史。触发需要 entryCount 先发生分岔（代码库在别处已明确预期该形态并为此设了守卫）。
- 建议：import 路径的 dirty 判定与 discard 对齐：改用实际条目行数（readBranchEntries）判定，或至少先跑 assertWorkingTreeEntryCountIntact 再决定，并在 conformance 套件里补 entryCount=0 但有条目行的导入用例。

### [minor] 首次全量导出把整段历史的提交 id 塞进一条 IN 查询，并一次物化全部变更集行 — packages/rxdb-plugin-working-tree/src/commit/commit-exchange.ts:168
- 证据：readStoredUnitsOf 用一条 operator: 'in' 规则装下整段历史的所有 commit id（首次上传不给 afterCommitId 时就是该分支全部可达提交，verifyContent 在导入侧对整批 id 做同样的事），随后把该分支全部 CommitChangeSet 行一次性读进内存摊成记录；整个过程跑在 runEnabled 开的写事务里，导出期间本库的其他写全部排队。SQLite 家族的语句变量数有上限（常见 32766，个别构建低至 999），提交数超过即抛错而不是分页——同一包内 import-precondition.ts 明确按 IDS_PER_SELECT = 500 分块限语句长度，此处的读写没有同样的防护。置信度：全量物化与写事务互斥（阻塞其他 writer）是可确认的行为；硬上限数值随后端与构建而异。
- 建议：按 import-precondition.ts 的 IDS_PER_SELECT = 500 分块读取（IN 查询分批 + 结果流式合并），并补一个超过单批上限的历史导出测试。

### [minor] 导入批次无大小上限：整批 id 一条 IN 读回，且每提交在写事务里多次串行往返 — packages/rxdb-plugin-working-tree/src/working-tree/import-command.ts:331
- 证据：checkCommitExchangeBatch 只验形状不设批次上限；verifyContent 的 loadCommitsByIds(commits.map(...)) 把整批提交 id 装进一条 IN 查询（与导出侧同一条语句变量上限风险），随后 walkFirstParents（第一父链上每个本地提交一次 loadCommitsByIds）、unitsAlong（每个本地提交一次读 ChangeSet）、recordForkPointOnce（每个应用提交一次读、可能一次写）都在同一个写事务里串行往返——服务端一次下发上千提交时是数千次查询夹在一笔写事务里，且整段应用期间该库的写队列被独占。分块读的现成对照（import-precondition.ts 的 IDS_PER_SELECT）没有用在这几条路径上。
- 建议：为导入批次设置量级上限（提交数、单元数），并沿 walkFirstParents/unitsAlong 路径按 IDS_PER_SELECT 分块读，把写事务内的往返次数降下来；同时补大批次导入的 perf/上限测试。

### [minor] `name in patch` 走原型链：列名撞 Object.prototype 成员时读到继承值，导致整批导入被误拒 — packages/rxdb-plugin-working-tree/src/working-tree/import-precondition.ts:483
- 证据：insertedValuesOf 用 name in patch 判断插入补丁是否给出某列；in 沿原型链查找，而补丁是 JSON.parse 产物（原型为 Object.prototype），所以实体若有字段名叫 constructor / toString / hasOwnProperty / valueOf 且插入补丁省略该列时，'constructor' in patch 恒为 true，values 里存的是继承来的函数（如 Object 构造函数）而非该属性的默认值。后续任何单元在 preImageHolds 里拿该列核对时，函数与真实默认值 isEqual 恒为 false，整批被判 precondition_mismatch 拒绝——本文件其他处（如 commit-exchange-json.ts 的 readObject）刻意用 Object.hasOwn 避开这个坑，这里不一致。错误方向是保守的假拒绝，不会放行错误数据；触发依赖罕见列名。
- 建议：把 `name in patch` 改为 Object.hasOwn(patch, name)，与本文件及 commit-exchange-json.ts 的既有写法一致，并补一条列名为 Object.prototype 成员的补丁用例。

### [minor] serialize 对运行时误传类型的 units 抛裸 TypeError，破坏「CommitExchangeJsonError 是唯一失败出口」的契约 — packages/rxdb-plugin-working-tree/src/commit/commit-exchange-json.ts:348
- 证据：serializeCommitExchangeRecord 里 record.units.map(unitJsonOf) 直接调用；运行时若 units 不是数组（null、undefined、对象、字符串），抛原生 TypeError，而不是 CommitExchangeJsonError。本文件文档把 CommitExchangeJsonError 声明为 parse/serialize 两个函数的唯一失败出口（@throws），且同一函数对 createdAt 做了防御（isoInstantOf 按 unknown 读、value instanceof Date 判断、报 invalid_created_at），parentIds 误传成串也有测试钉住 invalid_field——units 是唯一没防御的字段。交换子路径的目标用户是服务端（含从自己库读出未经验证记录再合成合并提交的场景），拿到的是无 problem/path/commitId 的裸 TypeError。失败场景：服务端把未经 parseCommitExchangeRecord 校验的记录（如自己行映射的结果）传给 serialize，units 为 null → "Cannot read properties of null (reading 'map')"，而契约承诺的是 invalid_field@$.units 的 CommitExchangeJsonError。
- 建议：加 Array.isArray 守卫后 fail('invalid_field')，与 createdAt/parentIds 的防御对齐，并补 units 误传类型的测试。

### [minor] dispose() 与 start() 竞态：泄漏 auth 订阅与频道，且 dispose 之后仍写共享存储 — packages/rxdb-adapter-supabase/src/session/supabase-session.ts:302
- 证据：#start() 在 await this.#createClient(...)（默认实现是动态 import supabase-js，窗口不小）之后不检查 #disposed 就直接 #listen(client)（第 304 行）。若 await 期间调用了 dispose()（第 292-299 行），dispose 的清理在 #unsubscribe/#channel 赋值之前执行，之后 #listen 注册的 onAuthStateChange 订阅与 BroadcastChannel 再无人关闭——#onAuthEvent/#onChannelMessage 虽有 #disposed 守卫不会改状态，但监听泄漏到页面生命周期结束。#start 的延续还会继续执行 getSession → #accept(null)/#reject → #signedOut() → clearSessionRecord，这条路径（第 345-347、311、397-401 行）没有 #disposed 检查，会在 dispose 之后写共享存储；记录键按 scope 固定（rxdb-supabase-session:<scope>:identity），后继 SupabaseSession 实例刚写下的身份记录可能被旧实例的迟到延续删除。失败场景：React 18 strict mode 双挂载（建 A → start → dispose → 建 B → start → B 登录写下记录），A 的动态 import 晚于 dispose 返回，A 的 getSession 恰好拿到 null（B 尚未登录）时 clearSessionRecord 抹掉 B 之后写下的记录；无论哪种时序，A 泄漏的监听都会常驻。同一族问题：start() 失败后重置 #started 允许重试，若失败发生在 #listen 之后（如 writeSessionRecord 触发 localStorage 配额错误），重试会再建客户端并覆盖 #unsubscribe/#channel，第一对监听从不退订。现有测试只覆盖 start 完成后再 dispose，未覆盖 dispose-during-start。
- 建议：在 await 之后先查 #disposed（已 dispose 则不 #listen、不继续 getSession/写存储），失败重试前清理已注册的监听，给 #signedOut() 的存储写加 disposed 守卫，并补 dispose-during-start 的竞态测试（严格模式双挂载场景）。

### [minor] 过期本机记录仍进入首屏快照，与离线恢复口径不一致 — packages/rxdb-adapter-supabase/src/session/supabase-session.ts:405
- 证据：#initialState()（第 403-407 行）读到本机记录就直接采用、不检查 expiresAt > Date.now()，而离线恢复路径 #restore()（第 371-377 行）有同一条过期判定。于是「离线冷启动 + 记录已过期」时，start() 完成前的快照以过期用户为身份（status: 'starting'），start() 后 #restore 判定不可用翻成访客/未登录（#guestState(false)，visitor 未启用时 identity 为 null），identityKey 变化 → generation+1 并发 identityChange$。这与文件头「离线冷启动只沿用未过期的那份」的承诺不一致，且 #restore 不清过期记录，每次冷启动都重演同一翻转。失败场景：应用按类文档给出的首屏模式（'starting' 状态文档明说用于首屏前同步建库，identityChange$ 订阅 → location.reload() 处理换号）运行时，页面重载后记录仍在、同样的「starting 快照 = 过期用户 → start 后翻成访客 → 身份变化 → 重载」重复，离线状态下形成无限重载循环；在线时 getSession 拿到 null 会走 #signedOut 清掉记录、循环自愈，所以只在离线 + 过期记录 + 订阅先于 start() 时触发（置信度高的是口径不一致本身）。spec「首屏之前」只测了未过期记录的首屏快照，未覆盖过期记录。
- 建议：#initialState 套用与 #restore 相同的过期判定（过期记录不进入首屏快照），并补「首屏快照读到过期记录」的测试。注：按复核结论（见 REFUTED 抽样第 2 条），「按文档模式必然无限重载」的升级依据不成立——先 await start() 再订阅的文档模式下无重载循环，实际后果是首帧短暂误报过期用户 + 一次本不该有的 identityChange，修复口径不一致即可。

### [minor] RxDBOptions 的顶层 TSDoc 被新插入的 RxDBAccessOptions 截断，注释错挂到新接口上 — packages/rxdb/src/rxdb.interface.ts:96
- 证据：diff 把 RxDBAccessOptions（第 96 行）连同它自己的注释插进了第 77 行「RxDB 顶层配置」注释块与 export interface RxDBOptions（第 101 行）之间。TSDoc/TypeDoc 把离声明最近的那块注释挂给 RxDBAccessOptions，于是「RxDB 构造器消费的形状。dbName + entities 是初始化前置条件……sync 必填……」这段描述 RxDB 构造选项的文字变成了 RxDBAccessOptions 的摘要——内容与该接口完全不符（它只有一个 scope 字段）；同时 RxDBOptions 本身失去顶层摘要，API 文档里主配置接口没有总述。失败场景：生成 API 文档或任何按 JSDoc 摘要消费的工具都会读到错挂的摘要，误导调用方以为 RxDBAccessOptions 承担构造器选项语义。
- 建议：把 RxDBAccessOptions 接口移到 RxDBOptions 之后，或把原注释块下移到 RxDBOptions 正上方，并核对 API 文档生成结果。

### [minor] 库名长度守卫只覆盖 idb VFS，idb-memory 与 idb 共用同一 IndexedDB 存储布局却放行 — packages/rxdb-adapter-sqlite-wasm/src/database-name.ts:25
- 证据：assertSqliteWasmDatabaseName 在 vfs !== 'idb' 时直接 return，idb-memory、opfs 等一概不校验（文档声明「只有量过上限的 idb 校验」）。但 RxDBAdapterSqlite.dropStorage 的 TSDoc 把 idb 与 idb-memory 并列为「独立的 IndexedDB 库 <库名>.sqlite.db」——两者存储布局相同；46 字节的推导里预留了 -journal 的 8 字节，而 idb-memory 用内存日志、可能不占这段预算（也可能 VFS 的 xFullPathname 仍统一按 64 字节预算截断），这个 VFS 的真实上限没有被量过。失败场景：应用以 vfs: 'idb-memory' 打开一个 47+ 字节库名的库（按身份派生库名的用户只会拿到 idb 的 46，别的 VFS 无人把关），若该 VFS 同样受路径上限约束，用户仍会撞上 sqlite3_open_v2 只报「打不开」的不透明失败——正是这个守卫要消除的失败形态。置信度低：idb-memory 可能根本不受该约束（此时守卫不该照搬 46）。
- 建议：实测 idb-memory 的库名/路径上限：若同样受限则纳入守卫（或按实测值校验），若不受限则在文档中写明 idb-memory 豁免的理由，避免按身份派生长库名的用户因 VFS 不同得到不同的报错体验。

### [minor] signInDemoAccount 把 onSignedUp（加入默认租户）推迟到会话层确认之后，确认失败则默认租户加入被跳过且重试不补 — apps/dev-rxdb-supabase/src/app/supabase-session.ts:121
- 证据：signUp 成功返回会话后不立即调 onSignedUp，而是等 session.signIn 整体完成（含会话层的 Auth 身份确认）后才 if (signedUp) await onSignedUp()。注册和确认之间存在一个失败窗口——本分支文档明示会话层在登录方法交回会话后还可能抛错（unreachable：确认身份时连不上 Auth；superseded：确认途中身份被别的登录抢先；存储/跨标签页异常）。这些错误在 signUp 已经建好账号和会话之后抛出，onSignedUp 不会执行。失败场景：首次登录时注册成功，随后的身份确认因瞬时断网抛 unreachable，switchTo 的 catch 弹提示、页面不重载；用户重试时 signInWithPassword 成功（不再走 invalid_credentials 分支），signedUp 恒为 false，onSignedUp 永远不再触发——账号已存在但从未加入默认租户，该账号看不到租户数据，且没有任何路径补加（仅模拟服务端面板可手动补加）。旧实现是在 signUp 返回会话后立即调 onSignedUp，此窗口不存在，属于本次 diff 引入的错误路径回归。影响面为 demo 应用且窗口较窄。
- 建议：把 onSignedUp 的调用时机移回 signUp 返回会话后立即执行（或把「加入默认租户」做成幂等操作并在确认失败重试路径上补触发），并补一条「signUp 成功但身份确认失败→重试登录」的测试钉住租户加入行为。

### [minor] checkAcSymbols 对「全部 AC 均为候选」的故事双重放行：In Review 全绿规则与 Done 未验规则都被绕过 — scripts/audit/requirements-consistency.mjs:950
- 证据：current/open 只在 !candidate && symbol !== undefined 时计数（第 941-944 行），聚合规则 fm.status === 'In Review' && current > 0 && open === 0 才判全绿；Done 的 ⬜/⚠️ 检查同样是逐行且 !candidate 才判。当故事的验收标准表里每一行都显式标为候选/移出并登记了 candidate_acs 时，current === 0，两个状态门禁都不触发——本工具新增「In Review 全绿必须直接标 Done」规则的本意是「实现 PR 内直接标 Done，否则留一条未 ✅ 的 AC」，但一条把全部 AC 都推给候选范围（即当前承诺为空）的 In Review 故事既不要求标 Done 也不要求留待办，可以无限期停在 In Review；同理一条当前承诺为零的 Done 故事也能带着零条已验证 AC 通过。失败场景：某个故事把自己重排为「全部 AC 进 candidate_acs」，状态改 Done 或停 In Review，requirements-check 全程绿，读者无法从状态符号看到该故事实际上什么都没验收。行为确凿；是否属于设计豁免（候选=明示延期）存疑。
- 建议：聚合层补一条「current === 0 且有数字 AC 行」的检查（例如要求 In Review 至少一条当前承诺 AC），使全量候选的故事不再双重放行，并补对应 fixture。

### [minor] 合并进入历史后 limit 提前收兵永久失效，分页退化为全图串行 BFS — packages/rxdb-plugin-working-tree/src/commit/list-commits.ts:264
- 证据：traverseFromHead 一旦在遍历中见到任何合并提交（sawMerge 每次遍历独立判定，但见到即不再用 budget 提前停），listCommits({limit}) 无后置过滤时传入的 budget 就完全失效，分页调用退化为走完整张可达图；BFS 每层一次 loadCommitsByIds，线性段每层恰一个提交，5000 提交的历史带一个合并时，每次翻页约 5000 次顺序往返。代码注释承认这是换取排序正确性的取舍（「不走完全图就排不对，于是忽略 budget、走完再排、交给调用方截断」），但代价与历史总长度成正比而非与调用方要的页大小成正比，limit 在「被合并过的分支」上从此不再有任何成本控制作用，且该热点是永久性的。失败场景：设备经 US-319 导入一个合并提交后（AC#6 路径），UI 以页大小 50 打开提交历史，仅第一页就在 PGlite/Supabase 等网络后端上产生数千次串行往返，历史视图秒级卡顿或超时；这是导入功能落地前不存在的退化（此前历史无合并，budget 一直生效）。严重度取 minor 是因为取舍在 @remarks 里被明确记录、且线性历史代价不变。
- 建议：为合并历史的分页引入增量遍历/水位（如按拓扑序边遍历边产出、凑满一页即停，或缓存可达图与每层边界），并补「带合并提交的历史 + limit 分页」的查询次数断言测试。

### [minor] 服务端批次形状闸门只有种类约束、没有量级上限，恶意上传可无限放大后续读成本 — packages/rxdb-plugin-working-tree/src/working-tree/import-batch.ts:88
- 证据：checkCommitExchangeBatch 是 README 教服务端在收上传时执行的唯一平台级校验（导入命令在第一条写语句之前也用它），但它只判形状种类、不判量级：合并提交的 parentIds 只要求 count >= 2、没有上限；normal/merge 的 units 数量无上限；patch/inversePatch 无深度与大小限制；批次长度、id/message 等字符串长度全部无上限。形状校验本身是 O(n) 的，一个带百万父指针的 merge 提交或带数 MB 补丁的单元会原样通过校验并被服务端存储、转发给其他设备；此后每台设备的每次 listCommits/exportCommits 遍历都会经 nextFrontier 与 orderChildrenFirst 对每个提交物化完整 parentIds（后者每次 new Set(parentIds)），unreachable_from_head/not_topological 也在每次导入时全量迭代——单次恶意上传塑造了该分支上所有后续读取的每调用成本。失败场景：有上传权限的攻击者提交一个带 10^6 个父的合并提交（或巨型补丁单元），服务端按 README 示例原样收下并下发；所有同步了它的设备每次打开历史列表都要付 O(父数) 的遍历成本，叠加存储的 JSON 体积，构成借合法 API 调用实施的 slow-loris 式拒绝服务。可利用性中等——取决于服务端自身的存储策略，但本函数就是文档钦定的「服务端校验上传批次」入口。
- 建议：在 checkCommitExchangeBatch 里补量级上限（父指针数、units 数、patch/inversePatch 字节数与深度、批次长度、字符串长度），并补超限拒绝的测试，同步更新 README 服务端示例。

### [minor] [escalation-check] netDeltaOf 空补丁静默吞掉维持 minor：与合法归零不可区分 — packages/rxdb-plugin-working-tree/src/working-tree/projection-actions.ts:209
- 证据：复查第一轮发现（注释声称对空补丁「当场抛」、代码静默返回 []）：维持 minor、不升级。该行同时承接两种输入——(a) 合法的值级归零（patch 与 inversePatch 逐字段相等，US-307 US1-AC7 的正常语义，本地捕获规则 4 明确不做事前归零，所以历史单元里出现两侧相等的 UPDATE 是正常形态，必须静默返回 []）；(b) 被篡改的历史单元（patch 被改成空对象 {}）。代码无法区分两者，「当场抛」会误伤 (a)。而 (b) 要造成静默丢行，需要攻击者同时改写指纹列才能通过 commit-graph-guard 的指纹复核——有这种能力的人可以直接改业务表，损失不因这里抛错而避免。因此该矛盾是注释与实现的措辞不一致，实际风险面没有超出 minor。
- 建议：维持 minor 不升级；修复方向以改注释为准（说明空补丁含合法归零与损坏两种形态、代码统一按零差异返回），不建议加「当场抛」守卫。

### [minor] 增量导出（afterCommitId）每次都整段历史全量遍历，同步轮询按 O(历史) 查询付费 — packages/rxdb-plugin-working-tree/src/commit/commit-exchange.ts:235
- 证据：readCommitExportPage 无论 afterCommitId 给不给，都先 listReachableCommits(executor, ref.headCommitId) 从 HEAD 沿全部父链走完整张图（list-commits.ts 的 traverseFromHead 无 budget，线性历史 = 每层一次 IN 查询，N 个提交 N 次查询），再在 readExcludedIds（第 208 行）里把 afterCommitId 的整条祖先链 collectReachableCommitIds 再走一遍（又是 M 次查询）。即使增量只有 1 个提交（afterCommitId = HEAD~1），一次导出也发 ~N+M 条串行查询，且跑在 runEnabled 的受管写事务里，串行写队列被整段阻塞。同步层每提交一次就调一次导出的话，1000 提交的历史每次轮询约 2000 条查询。这与第一轮的「一次 IN 物化全部变更集行」是不同机制（那一轮是变更集行物化，这里是提交图遍历次数）。置信度高（机制逐行可证），影响面取决于同步层的调用频率。
- 建议：为增量导出引入按分支存的水位/派生结构（list-commits.ts 的 TSDoc 已承认该架构项顺延），使 afterCommitId 增量只遍历新增区间；短期至少避免在写事务里做全图遍历。

### [minor] 导入的系统根节点保留服务端任意 message，打破本地写路径钉死的固定文案不变量 — packages/rxdb-plugin-working-tree/src/working-tree/import-command.ts:645
- 证据：insertImportedCommits 把 record.message 原样交给 buildCommitRows 落库，而 import-batch.ts:184 的 invalid_message 只要求 trim 后非空——服务端（或旧版客户端）发一个 message 为任意非空串的 baseline/branch_baseline 节点，形状检查、指纹复核（指纹域含 message，自洽）、损坏守卫（按落库值重算）全部通过。本地 writeCommit 则不可能写出这种节点：assertValidCommitInput 强制系统根节点 message 必须为 null，resolveCommitMessage 换成 SYSTEM_COMMIT_MESSAGES[kind]。write-commit.ts:51 的 TSDoc 明说两条固定文案是 FR-044 物化屏障认出 branch_baseline 的依据（「同一条文案会让物化屏障认不出」），import-batch.ts 文件头也承诺「导入落下的节点与本地 commit() 写下的节点在损坏守卫眼里是同一种东西」——这条不变量被导入路径静默打破，且没有任何检查报错。全仓 grep 确认当前生产代码里没有按文案匹配来识别基线节点的消费方（只有写侧用该常量），所以今天没有直接故障；这是潜伏的契约风险（屏障或守卫一旦按文案识别，导入节点即失配）。
- 建议：导入路径对系统根节点把 message 规范化为 SYSTEM_COMMIT_MESSAGES[kind]（与本地写路径一致），或至少补一条形状检查拒绝「系统根节点带任意非固定 message」，并加测试钉住不变量。

### [minor] 本地允许带单元的系统根节点，但交换契约要求系统根节点零单元——这类节点永远导不出去 — packages/rxdb-plugin-working-tree/src/commit/write-commit.ts:233
- 证据：assertValidCommitInput 对非 normal 种类只查 message/author 为 null，不查 units（注释「例外只放宽『允许为空』」），commit-empty-and-baseline.spec.ts:255-267 还专门钉住「系统根节点带变更单元时照常写 ChangeSet」。而本分支新增的交换契约 import-batch.ts:86-91 KIND_RULES 规定 baseline/branch_baseline 的 units 必须 count === 0（invalid_units），且 checkCommitExchangeBatch 同时是 ./exchange 子路径交给服务端的同一份判定。于是本地合法写出的「带单元基线」一旦被 exportCommits 交出，另一端（或服务端）按 invalid_units 整批拒绝，节点永久无法同步；两端各自单测都绿（本地端测「允许」，交换端测「拒绝」），正是「两份规则分岔的那天两边单测都是绿的」的形状。今天生产上没有调用方给系统根节点带单元（enable 迁移与分支物化都传空 units），所以实际不可达，属契约不一致的潜伏项。
- 建议：二选一：KIND_RULES 放宽为「系统根节点单元不限」并对齐指纹/守卫，或 assertValidCommitInput 收紧禁止系统根节点带单元并删掉 commit-empty-and-baseline.spec.ts:255-267 那条钉住的测试。

### [minor] assertJsonValue 对深嵌套补丁栈溢出，裸 RangeError 逃出「CommitExchangeJsonError 唯一失败出口」契约 — packages/rxdb-plugin-working-tree/src/commit/commit-exchange-json.ts:200
- 证据：assertJsonValue 是 JS 递归，递归深度等于补丁嵌套深度，且每层都 new Set(ancestors)（O(depth^2) 内存）。实测（本机 Node 26）：JSON.parse 可解析到 1,000,000 层嵌套，而这段递归在约 3,905 层就抛 RangeError: Maximum call stack size exceeded。本文件文档明确承诺循环引用会被拦下（注释原文：循环引用要拦在这里，否则抛出来的是栈溢出，而不是本文件承诺的 CommitExchangeJsonError），但深度比环更容易从 JSON.parse 的输出里达到——攻击者只需把补丁写成约 5000 层嵌套的 JSON，parseCommitExchangeRecord 就抛裸 RangeError，绕过服务端为 CommitExchangeJsonError 写的全部错误分支（结构化 4xx、按 problem 枚举定位协议漂移、不带内容的日志），在 Supabase Edge Function 上就是未受控的 500。第一轮只报了 serialize 侧（误传类型丢 TypeError），parse 侧这条才是线上不可信输入能直接触发的。失败场景：恶意客户端上传 commits 数组，其中一条记录的 patch 是 5000 层嵌套对象——JSON.parse 成功、readPatch 通过 isJsonObject 检查、assertJsonValue 递归炸栈，调用方的 catch (e instanceof CommitExchangeJsonError) 落空，请求以未预期异常结束。测试盲区：exchange-entry.spec.ts 覆盖了循环引用与各类非 JSON 值（undefined/NaN/Date/Map/稀疏空位等），但没有深嵌套用例。
- 建议：限制递归深度（超过上限按 CommitExchangeJsonError 拒绝）或改迭代式遍历加显式祖先栈，并补深嵌套补丁的测试用例守住。

### [minor] inversePatch 为 {} 的 update/delete 单元让前像核对退化成只查存在，防分叉网被静默绕过 — packages/rxdb-plugin-working-tree/src/working-tree/import-precondition.ts:505
- 证据：checkCommitExchangeBatch 的 hasPatchShape 对 update/delete 只要求补丁是「普通对象」（isPlainRecord({}) 为 true），不要求非空；preImageHolds 于是遍历 0 个字段直接 return true——该单元的前像核对退化成「行在不在」的存在性检查，inversePatch 覆盖的列一个都没比。本文件头的核心目的就是堵「服务端按一份与本机不同的数据算了增量，叠上去不报错、两台设备静默分叉」——空 inversePatch 让这份核对对该单元完全不设防，UPDATE 打在旧值上拼出谁都没见过的组合照常落地。本地捕获路径不会产生这种形状（write-entry.ts 的 foldInversePatch 恒带至少一个 tracked 字段的首次捕获值），所以这类单元只会来自出错的服务端或任何合规矩的对端——而 contentFingerprint 是内容哈希不是签名，对端给自己的单元配上正确指纹毫无门槛，指纹核对拦不住它。失败场景：服务端按它自己那份已分叉的数据给某行合成增量、或对端直接构造一个 inversePatch 为 {} 的 update 单元（patch 里写任意新值），导入时前像核对只确认该行存在即放行，本机行被改成与任何一侧历史都不一致的值，而 status/diff/历史都看不出异常——这正是本模块声称要防止的静默分叉。exchange-entry.spec.ts 的形状测试只测补丁的有无（null vs 对象），没有任何空对象用例。
- 建议：在形状层拒绝 update/delete 单元的空 inversePatch（或至少要求至少一个被追踪字段），并补空对象补丁的形状测试。

### [minor] reconnect() 遇 user 为 null 直接返回：signIn 成功后确认失败的状态无自愈路径 — packages/rxdb-adapter-supabase/src/session/supabase-session.ts:247
- 证据：#accept() 在 getUser 不可达（AuthRetryableFetchError）时回落 #restore(session.user.id)，本机没有匹配记录时快照变成访客/未登录（user: null）；而 reconnect() 的守卫 if (!this.snapshot.user || !this.#isOnline()) 只改 online 标志就返回，永远不调 refreshSession()。signIn() 已成功（supabase-js 内部持有活会话），恰好确认身份的 getUser 网络失败 → 快照丢掉 user；此后文档承诺的「网络恢复后刷新会话并重新确认身份」入口 reconnect() 因 user === null 被跳过，这个活会话再也不会被重新确认——状态永久卡在访客，且本地身份记录也从未写下（记录只在 confirmed 时写）。失败场景：autoRefreshToken: false 的配置（本包真栈用例 identity-grants-only-stack.spec.ts 的 recordingClient 正是 persistSession: false, autoRefreshToken: false）下连 TOKEN_REFRESHED 都不会来：用户在 signIn 成功与 getUser 之间网络抖动一次，界面一直显示未登录/访客，本地写按访客授权被拒，只能靠整页重载（且重载时 Auth 可达）或下一次登录事件恢复。置信度高（代码路径确定，spec 无此用例）；触发窗口窄。
- 建议：reconnect() 的守卫放宽：即使快照 user 为 null，只要存在未确认的活跃会话（可记录一个 pendingSession 标记）就尝试 refreshSession() 重新确认，并补「signIn 成功→getUser 失败→reconnect 恢复」的用例。

### [minor] 跨标签页退出不注销被广播标签页的 supabase-js 会话，可被 TOKEN_REFRESHED 复活 — packages/rxdb-adapter-supabase/src/session/supabase-session.ts:384
- 证据：#endSession() 只调 auth.signOut({ scope: 'local' })（只清本标签页的 auth 存储），广播消息处理端 #onChannelMessage() 只调 #signedOut()（清本机记录、回落访客），不动本标签页 supabase-js 自己的会话。scope: 'local' 清不掉其他标签页的会话；当应用把 supabase-js 配成按标签页隔离的会话存储（persistSession: false，或 auth.storage 用 sessionStorage——常见配置）时，被广播标签页的 supabase-js 会话原样存活，它随后触发 TOKEN_REFRESHED（自动刷新成功，或任何 auth 事件）时 #onAuthEvent → #accept 会把这个用户重新确认回 signed-in 并重写本机身份记录——显式退出被静默撤销。默认 localStorage 共享存储下不会发生（A 的 signOut 连带清掉共享存储里的会话），这正是现有 AC#6 测试只断身份变化事件、没覆盖重开/刷新场景的原因。失败场景：两个标签页同登录 ALICE（sessionStorage 型 auth 存储），标签 A 点退出 → B 收到广播变访客；不到一个刷新周期，B 的 supabase-js 自动刷新成功 → TOKEN_REFRESHED → B 又变回 ALICE。用户视角：退出不生效。置信度中：广播端不注销本标签页会话是事实；「soft sign-out」是否为有意设计文档未声明。
- 建议：#onChannelMessage 处理广播退出时同步注销本标签页的 supabase-js 会话（或至少抑制随后的 TOKEN_REFRESHED 复活，如记录一个本地 sign-out epoch），并补「广播退出后被刷新事件复活」的用例；若 soft sign-out 是有意设计，则在文档中显式声明。

### [minor] 实体属性支持性校验不遵守 supabaseSyncedEntities 口径：身份专用实例带 binary 的 None 实体连不上 — packages/rxdb-adapter-supabase/src/RxDBAdapterSupabase.ts:1432
- 证据：connect() 第一步 #assertConfiguredEntitiesSupported() 遍历全部实体，#assertEntitySupported() 的跳过条件只有 getSyncConfig(...).remote?.adapter !== ADAPTER_NAME，SyncType.None（两侧都声明却不同步，US-238 明确「它从不碰远端」）不在排除之列，随后 getUnsupportedProperty 查出 bigint/binary 属性（或指向这类 id 的外键）就抛 SupabaseUnsupportedPropertyTypeError。本 diff 新增的单一口径 supabaseSyncedEntities()（supabase.helpers.ts）明确声明「连接时做不做自检、订阅不订阅、放不放行都按这一份判定，不各算一套」，并把 None 实体排除；但属性支持性校验仍用另一套口径（只看远端名），两套口径对同一实体给出相反结论——自检/订阅/放行当它不同步，属性校验却当它同步。失败场景：只接身份与授权的实例（服务端只有两个授权函数、没有业务表）带一个 sync: { type: None, local, remote: { adapter: 'supabase' } } 的实体（spec 里 PairedDraft 正是这种形状），该实体有一个 binary 属性（本地存附件的常见形状）→ connect('supabase') 直接失败，而该实体从不碰远端、远端也根本没有它的表；违反 US-238「连接时只调授权函数」的承诺（错误发生在任何请求之前，但连接被无谓阻断）。置信度中高。
- 建议：把属性支持性校验的实体集合改为 supabaseSyncedEntities() 口径（None 实体跳过），并补「含 None 实体 + binary 属性的身份专用实例能正常 connect」的测试。

## nit（9 条，紧凑列表）

- [nit] 备份块收窄强转，SAB 支撑的块会让 new Blob 抛 TypeError — rxdb-admin-template/apps/angular/src/app/backup/backup-ops.ts:33：sink 契约是 WritableStream<Uint8Array>（含 ArrayBufferLike），代码却 `chunks.push(chunk as Uint8Array<ArrayBuffer>)` 后直接 new Blob(chunks)；当前引擎只写 ArrayBuffer 支撑的块所以今天不炸，但假设只活在注释里。建议：加 ArrayBuffer.isView 检查或按需拷贝，避免未来 SAB 路径在备份收尾阶段抛晦涩 TypeError。
- [nit] status 默认值硬编码中文「在用」— rxdb-admin-template/apps/angular/src/app/entities/asset-entities.ts:43：默认值随 schema 生效，英文界面新建记录显示未翻译中文；en 词条表只翻译了字段标签、没有值翻译机制。建议：与产品确认意图后改为语言无关代码值（如 'active'）并在展示层做 value→label 本地化，或移除默认值。
- [nit] 同上（三端同源，Angular/React/Vue 的 asset-entities 第 43 行完全相同）— rxdb-admin-template/apps/vue/src/app/entities/asset-entities.ts:43：该默认值作为数据落库，之后切换语言也无法修正，与业务目录中英成对的定位冲突。建议：三端一并改为稳定代码值 + 展示层本地化，或干脆不给默认值。
- [nit] untilStopped 停机回调里 `void pool.end()` 吞掉连接池关闭错误 — rxdb-admin-template/scripts/dev/api.mjs:38：关闭失败时拒绝无人处理，进程在停机路径上打出 unhandledRejection 告警。建议：改为 pool.end().catch(err => 记录到 error 日志)，与 dashboard.mjs 的同步停机回调保持风格一致。
- [nit] 注释里生成配置的路径与实际不符 — rxdb-admin-template/deploy/local/kong.template.yml:5：注释写「生成的 .state/kong.yml」，实际生成路径是 .state/private/kong.yml（docker-compose.yml 挂载与 local-stack.mjs 都用 private 路径、权限 700）。建议：把注释路径改为 .state/private/kong.yml，避免按注释找生成文件扑空。
- [nit] assertRxDBAccessOptions 错误路径 JSON.stringify 可抛 TypeError，破坏「一律抛 RxDBError」契约 — packages/rxdb/src/entity/entity-permissions.ts:118：环状普通对象（a.self=a）能通过 isPlainRecord（只查原型为 Object.prototype），keys ≥2 走到 throw 路径时 JSON.stringify 抛 Circular TypeError；带 BigInt 值同理。建议：用 try/catch 包住序列化或改用只取键名/类型的安全描述，保证始终抛 RxDBError。
- [nit] 登记表注释的计数与实表不符 — packages/rxdb/src/trusted-write/trusted-write-intent.ts:27：HEAD 的 TRUSTED_CALLSITE_REGISTRY 共 17 行，其中 mergeChanges 实测 13 行（注释写 11 行）、点名文件 15 个（spec 标题写 13 个）；断言按 registry 运行时计算不会假红假绿，纯属注释计数错。建议：按实测数更正注释与 spec 用例标题。
- [nit] 定时器复位分支无测试覆盖（结论成立，措辞微调）— packages/rxdb-model/src/__tests__/entity-table/vtable/table-operations.spec.ts:130：spec 从未推进 setTimeout，table-operations.ts:136-141 清 pending resetTimer 并重新捕获的分支未被覆盖；第 130 行的第二条 resize_column_end 只是重复走了恢复路径。仅措辞收窄：VTable 在 pointerup 落于 canvas 外时可能连发两条 end（resizing 复位被 setTimeout(0) 推迟），「不会有连续两条 end」不绝对成立，但不影响结论。建议：补 fake timers 用例：resize_column → resize_column_end → 计时器未触发时再 resize_column（新列）→ 断言 state 被清空且按新列重新捕获宽度。
- [nit] 英文文档仍写 verifyPGliteRestored 旧的两参签名 — website/i18n/en/docusaurus-plugin-content-docs/current/adapters/backup.md:323：本次 diff 已给该公开导出加必填第三参 target: RxDB，中文文档与根 CHANGELOG（含迁移指引）已更新，en 翻译树未同步；英文读者按旧签名直调会编译期缺参报错（JS 下运行时解引用 undefined 抛 TypeError）。建议：与 zh 版同步更新 en 文档该表格为三参签名；若翻译树由 docusaurus write-translations 在发版时再生成，则确认该流程生效即可。

## REFUTED 抽样（6 条，全部列入；REFUTED 共 6 条）

- rxdb-admin-template/apps/react/src/app/app.tsx:53 — 命令面板来源注册 effect 无清理，切换语言时重复注册抛错导致整个应用崩溃。反驳：effect 是表达式体箭头函数，其返回值就是 registerSource(...) 的返回值；packages/rxdb-admin/src/palette/controller.ts:179-194 的 registerSource 注册后返回注销闭包（删除 #sources 条目、中止搜索、refresh），类型正是 useEffect 的 Destructor。React 在依赖变化（locale 切换）与 StrictMode 开发模式双跑挂载时，都会先执行上一次 effect 返回的 cleanup 再执行新 setup：旧 'records' 来源先被注销，第二次注册不会命中重复 id 抛错（注销闭包还带守卫，顺序错乱也安全）。React 端与 Angular（effect + onCleanup(registerSource(...))）、Vue（watchEffect + onCleanup(...)）行为等价，只是注销函数以箭头表达式隐式返回的方式交给 React，属合法且正确的 EffectCallback 用法。无 bug，仅有「隐式返回 cleanup 写法不够直白」的可读性空间。
- packages/rxdb-adapter-supabase/src/session/supabase-session.ts:405 — [escalation] 过期本机记录仍进首屏快照：按文档集成模式离线无限重载，minor 低估。反驳：代码事实全部属实（#initialState 不检查 expiresAt、#restore 才检查并回落 guest、过期记录不清除），但「按文档集成模式无限重载」不成立：类 TSDoc 示例先 await session.start() 再读快照、再订阅 identityChange$，而 #restore() 在 #start() 内同步执行，过期用户→guest 的翻转发生在订阅之前，事件被非重放 Subject 丢弃——按文档模式无重载、无循环，应用以 guest 正常可用；仓库内唯一消费者同样先 await prepareSupabaseSession() 再 bootstrap，且只置横幅标志不自动 reload。无限循环仅在消费者偏离文档顺序时才发生，这正是首轮 minor（首帧违反「离线冷启动只沿用未过期的那份」契约）所描述的程度，升级到 major 的依据不成立。
- rxdb-admin-template/apps/vue/src/app/shell/workbench-shell.spec.ts:132 — 单元测试内启动完整 Vite dev server 只为了校验 index.html 引导脚本，属环境级脆弱点。反驳：两条支撑依据均为事实错误——其一，React 端 apps/react/src/app/shell/workbench-shell.spec.ts:130-145 是逐字相同的用例，且三端 app-config.spec.ts 同样在单测里起 vite server，全仓共 5 处，是三框架刻意的对称模式；其二，该用例加载真实 vite.config.mts（plugins 含 offlineShell、appHtmlPlugin、vue、tailwindcss），验证的是 appHtmlPlugin 在真实配置里的接线与存储键一致性，直接调 transformIndexHtml 会丢失接线校验。middlewareMode + optimizeDeps noDiscovery 下不跑预构建与模块解析，属工程取舍，最多 nit。
- rxdb-admin-template/apps/vue/src/app/entities/collaboration-labels.ts:11 — collaborationLabels.entity 对未登记实体静默回退原始名称，与「无 fallback 兜底」铁律相悖。反驳：发现的自我驳回条件已满足——协作包契约明确定义了「标签缺失→显示原名」行为（packages/collaboration/src/client/labels.ts:16 TSDoc、第 22 行 return labels ? labels.entity(entity) : entity、第 24 行「字段不在清单里时为字段名」），应用端 entityLabels[entity] ?? entity 与包自身的文档化默认完全一致，是规范化的显示规则而非掩盖问题的兜底（AGENTS.md「删 fallback 暴露问题」针对的是遮蔽真实缺陷的兜底路径）；且输入集合是封闭的（COLLABORATION_ENTITIES 恰为 entityLabels 的三个键），三端实现逐字相同属刻意对称。
- rxdb-admin-template/apps/angular-e2e/e2e.config.ts:35 — Angular e2e 应用服务器无 strict-port 保护，孤儿进程可导致测到陈旧构建。反驳：仓库锁定的 @playwright/test@1.65.1 的 webServerPlugin 在启动命令之前先对 url 做真实 HTTP 探测（isURLAvailable，200-403 视为可用），reuseExistingServer:false 且已可用时直接显式报错、不拉起新进程；孤儿不响应时 _waitForProcess 将 URL 探测与新进程退出 Promise 竞速，EADDRINUSE 退出即显式报错——「探测先成功」要求孤儿在亚秒级窗口内从不可用变为可用，属极端角落。angular 已有的 url: baseURL + reuseExistingServer:false 正是 strictPort 的等效保护（strictPort 针对的是 vite 静默换端口的特性）；且 mjs 每请求实时 stat+createReadStream 读盘，孤儿服务的仍是同一 --static 路径的当前 dist 内容，「陈旧构建」前提不牢。残留仅为 mjs 缺 error 监听导致手动运行时报错不友好，属 nit。
- rxdb-admin-template/deploy/scripts/retention-check.mjs:304 — 过期重试的断言接受任何非 200 响应，验证不到「按新请求裁决」。反驳：核心前提「语义是重新执行并成功」与代码直接矛盾——packages/collaboration/src/server/tasks.ts:35 demand 重执行同一 task 创建命令必然抛 'exists'，handler.ts:41-45 把 'exists' 映射为 409：本脚本 beyond 命令「按新请求裁决」的正确结果就是 409 非 200（receiptRetentionMs=30 天后回执不再装载、按全新请求执行即撞重复任务 ID），脚本自身也采集 error/message 字段。AC#6 原文只说「过期后按新请求裁决」、无「成功」要求；改成要求 beyond.status === 200 会让门禁对正确实现报红。该断言已捕获最易出错的回归（保留期未生效、过期回执被原样重放→200+同体→检查失败）；pg-workspace.ts 的回执装载查询把过期行直接过滤掉，架构上不存在「过期即拒」的错误路径。残留缺口仅是未断言具体错误码（如 beyond.body.error === 'exists'），属 nit。
# 三、需求文档评审（rxdb-admin-template/requirements + 根旧树）

统计：CONFIRMED 81 条（critical 0 / major 5 / minor 75 / nit 1）、REFUTED 8 条、UNCERTAIN 0 条。

## Critical

（无 critical 级发现。）

## Major

### [major] 空间标识「可逆地编码团队与应用」与 D-21/C01 修订②的「服务端生成 UUID」互相矛盾 — rxdb-admin-template/requirements/plans/sync-workbench-redesign-tasks.md:127
- 证据：信息架构（第 127 行）规定空间路径段「可逆地编码团队与应用两项，不含空间名」，但同一文档的 D-21（第 347 行）与契约 C01 修订②已定「自助创建与个人空间的空间标识由服务端函数生成 UUID，请求不带标识」。UUID 是不透明随机标识，无法可逆解码出团队与应用；ADMIN-US-237 技术笔记（stories/collaboration/ADMIN-US-237-space-switcher-routes-restore.md 第 103 行）仍按旧模型写「编码与解析在协作包里一处定义，带往返用例」，自助建空间后该纯函数 encode/decode 往返用例无法成立，客户端解析标识只能走空间目录在线查询。阶段 1 的 237 是 High 优先级路由故事，实现者会面对两种标识模型（可推导编码 vs 不透明 UUID）。既有评审 D-13 只处理了 244 的「客户端生成暴露存在性」问题，未指出第 127 行与 237 的「可逆编码」表述与 D-21/C01 的矛盾。
- 建议：将第 127 行改为「空间标识为服务端分配的不透明标识（UUID），团队与应用经空间目录解析」，并同步改 237 第 103 行与其往返用例预期（客户端解析标识改走空间目录的在线查询）。

### [major] 根 epic-015/017 的「Admin 协作链路不动/协作包保持现状」与 2026-11-30 已定案的产品方向相反（评审 G-03 的状态升级） — requirements/epics/epic-015-identity-scoped-sync.md:55
- 证据：这是既有评审 G-03 的「恶化/状态变化」而非新发现：评审时（基线 6faa1dcb）D-14～D-24 的八项「先定的方向」尚属待确认，现在 rxdb-admin-template/requirements/decisions.md 第 112 行已记录「2026-11-30 产品负责人按推荐确认『先定的方向』八项，D-14～D-24 的方向由此定案」，D-14 第 116 行明确「修订或取代」根 epic-015 的「Admin 现有协作链路不动」与「改写 Admin 现有的 PR 协作链路」非目标、根 epic-017 的「先有平台、后迁 Admin 前保持现状」。但根文档原封未动：本文件第 55 行仍写「Admin 现有协作链路不动」、第 134 行非目标仍排除改写 Admin 的 PR 链路；requirements/epics/epic-017-pr-only-team-data.md 第 29～30 行仍把「C02～C06 是验收依据、平台化不放宽任何一条」与「Admin 协作包保持现状」当边界（而 C02/C03 正被 D-15/D-16/D-20 改写）。D-23 第 205 行把改写推迟到 Backlog 的 ADMIN-US-226 且需产品与平台负责人共同签字，在其交付前，平台侧读者按根文档规划会得到与已拍板方向相反的结论，有实现方向性误导风险。
- 建议：在根 epic-015/017 的相关行加修订注记指向 decisions.md D-14 定案（如「本段被 D-14 修订，见 rxdb-admin-template/requirements/decisions.md」），或按 D-14 口径直接改写边界与非目标表述，避免方向性误导。

### [major] [escalation] 239 依赖的「夹具直接造版本」能力在整个需求集内无任何故事认领 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-239-first-load-offline-import-local.md:141
- 证据：第一轮记为 minor（「225 未定义该能力、dependsOn 也没有 225」），复查确认该问题比 missing dependsOn 更严重：能力无处认领。239 技术笔记声称「AC#1～AC#3 需要一个主干版本多于两页的空间：由 ADMIN-US-225 的夹具服务直接造版本，不经界面逐个合并」，但 (a) 225 的技术笔记明确写「只用现有入口，不新增服务端命令与迁移」，其夹具只经 initialize/policy/invite/accept_invite 建账号与空间，没有造版本；(b) 239 自己的实现文件清单（150～165 行）也没有新增任何造版本的夹具路由；(c) grep 计划 sync-workbench-redesign-tasks.md 与 225/226 全文，「造版本」能力没有任何故事或计划条目认领。失败场景：实现 239 步骤一（首次载入进度、续传——本故事核心 AC）时，AC#1～AC#3 的 200+ 主干版本前置条件没有已定义的方式建立，实现者要么自行发明一条未登记的夹具路径（与 225「只用现有入口」冲突），要么这些 AC 无法按文本执行。
- 建议：在两个落点择一并写入计划：在 225 夹具一节补「按需批量造主干版本」的路由说明（其 AC 已冻结，需走变更流程），或在 239 内新增造版本夹具并列入实现文件与 AC；同时 239 的 dependsOn 加 225，在计划中登记该能力的归属。

### [major] 262 称「本机提交历史」留在原处，与 229/228 已定义的下线直接矛盾 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-262-one-step-submit-request-merge.md:108
- 证据：262 技术笔记写「状态条里的其余部分不动，ADMIN-US-228 定为锚点的『本机提交历史』（data-commit-id、data-author-id）留在原处」。但 229 在 In Scope 第 41 行明确「…任务状态条的版本信息行与『本机提交历史』列表下线」，技术笔记 161 行写「随它一起下线」并给出替代锚点（sync-result 的 data-branch-head、230 的 pull-version），实现文件 175 行写「删除…版本信息行（meta()）与『本机提交历史』（localHistory()）」；228 迁移清单 103/124/142 行同样写「版本信息行与『本机提交历史』列表随旧按钮一起由 ADMIN-US-229 删除」「localCommits 助手随之…改读这两处」。失败场景：阶段 1 合入 229 后 localHistory() 已不存在，阶段 6 实现 262 时其「状态条其余部分不动、本机提交历史留在原处」的指令无法执行，两条故事对同一 UI 元素的去留直接冲突，必须回改其一。
- 建议：把 262 该句改为「锚点已被 229 的 data-branch-head/pull-version 接替」，并同步核对其 AC 与技术笔记中所有引用「本机提交历史」的位置。

### [major] 配额判定未定义与并发写入的串行化方式：按现有锁顺序（218 切片 D），并发上传可双双越过配额判定，硬上限被打破且无并发边界用例 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-248-space-scale-quota-retention.md:133
- 证据：规范规定「凡是写入新版本的命令都在写入之前判定」（upload/fork/接替登记在 acceptChain() 之前调用判定函数），「在事务内读版本行判定」，而版本行的 UPDATE 是「每个写事务的最后一步」。218 切片 D 锁顺序（治理行 FOR SHARE → PR 行 → 共享引用 → 任务引用 → 版本行）里，不同任务的上传在到达版本行之前没有任何互斥锁（治理行是共享锁，任务引用各锁各的），且 218 AC#4 明确要求「不同任务并发上传不再串行」。因此：若判定按字面在 acceptChain() 前普通读取版本行，同一空间两条并发上传会同时读到 99999/100000、双双通过判定，最终 100001 超过配额——违反 C10 的「整笔拒绝、总量有界」（D-21 自助建空间后总量必须有界是配额的存在理由）；若改为判定时对版本行 FOR UPDATE 并持有到提交，则所有写版本命令在整个事务期间串行，直接回归 218 AC#4 已关闭的「不同任务并发上传不再串行」。两种简单实现各违反一条已验收的保证，规范未给出第三种方案。测试盲区：engine.spec 只覆盖「配额判定覆盖上传、分叉与接替登记三处调用点」，repository.integration.spec 的并发用例是「并发合并」——合并恰好不判定配额；没有任何用例覆盖同一空间两条并发上传同时撞上配额边界的场景（AC#5 的「另开一个标签页」是顺序操作）。
- 建议：在 248 技术笔记明确判定语句的锁模式（如判定时 FOR UPDATE 版本行并接受串行化、或以可序列化隔离重查判定），并补一条同一空间两条并发上传同时撞配额边界的集成用例。

## Minor

### [minor] 评审 D-13（空间标识由客户端生成）已修复：改为服务端函数生成，请求自带标识即拒绝 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-244-self-serve-team-space-lifecycle.md:35
- 证据：交叉评审 D-13 曾指出「空间标识由客户端生成（重试才有稳定键）」泄露存在性且不必要。当前文本已改写：In Scope 写明「空间标识由服务端分配……带了空间标识即拒绝」，技术笔记第 100 行「空间标识由函数分配，不由调用方给出」，AC#8 预期改为「自带空间标识的两次请求得到同一种拒绝（请求字段不合法），与该标识是否存在无关」。评审引文已不在现文件中。
- 建议：已修复，无需处理，可销账。

### [minor] 评审 D-14（向导档位与名称唯一性未写全）已修复：两档与重名规则均已写明 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-244-self-serve-team-space-lifecycle.md:112
- 证据：D-14 曾指出向导能否选多级审批、空间名是否允许重名未写。现技术笔记「向导的两档」明确「向导只提供直接推送与需要审核两档……创建后到 ADMIN-US-243 的设置页修改」；「名称规则」写明「不要求唯一（两个空间可以同名，切换器靠角色与已归档标记区分）」。
- 建议：已修复，无需处理，可销账。

### [minor] 评审 E-30（AC#7 第三种情形缺退出确认步骤）已修复：前置已补「（有退出确认时选「仍然退出」）」 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-252-offline-start.md:65
- 证据：E-30 曾指出 AC#7 第三种情形「离线时主动退出账号」未写 234 的退出确认步骤，照字面执行会停在确认框。现 AC#7 前置已改为「离线时主动退出账号（有退出确认时选『仍然退出』）」，与该故事 Out of Scope 引用的 ADMIN-US-234 AC#2 口径一致。
- 建议：已修复，无需处理，可销账。

### [minor] 评审 F-48（AC 复验范围错列 001/004 治理故事）已修复：改为 002/003/101/102 + 222 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-267-migrate-local-data-into-personal-space.md:80
- 证据：F-48 曾指出「ADMIN-US-001～004、101、102 的既有用例在个人空间上以三端运行」中 001/004 是需求治理故事、无可运行用例。现 AC#9 已改为「ADMIN-US-002、ADMIN-US-003、ADMIN-US-101、ADMIN-US-102 现有的浏览器用例与 ADMIN-US-222 的换账号隔离用例已改在带命令入口的全栈基座上」，001/004 只保留「需求门禁照常通过」一句。
- 建议：已修复，无需处理，可销账。

### [minor] 评审 F-47（旧工作台库指代不明等五点）已修复：背景明确口径、原地改造限制与 dropStorage 缺口处置均已写明 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-267-migrate-local-data-into-personal-space.md:25
- 证据：F-47 的五点中，①背景已补「本故事说的『旧本机数据』是 222 之后按账号派生的工作台库里的数据」（第 25 行）；⑤技术笔记已重写为完整的「为什么只能导入」三段说明（enableIfEmpty/importCommits/备份指纹，第 27 行）；④「适配器 dropStorage 登记为受支持的移除入口」缺口与「若被撤，清除保持未交付」的处置已写明（第 64 行）；②③的只读实现（RxDBOptions.readOnly，第 118 行）与本机数据子树路由（第 128 行）也已落笔。
- 建议：已修复，无需处理，可销账。

### [minor] 评审 F-46 部分修复：AC#2 已补同标识记录与「不需要」后果；大批量导入后推送上云的用例仍未立 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-267-migrate-local-data-into-personal-space.md:73
- 证据：F-46 曾指出 AC#2 重述 239 预览时缺「同标识记录选覆盖或跳过」且「不需要」无后果。现 AC#2 已补「逐条列出同标识的记录并让我选覆盖或跳过，不选不能确认」，AC#5 已定义选「不需要」后「引导卡消失；切换器仍有『本机数据』，标明已处理、只读」。但 F-46 建议的「导入 6000 条记录后推送上云」（走 261 分批与「已上传、尚未进入主干」的最脆弱路径）仍无对应 AC——AC#4 只覆盖分批、中断与配额，未覆盖大批量导入之后的实际推送。
- 建议：补一条大批量导入后实际推送上云的 AC（复用 261 的分批），覆盖「已上传、尚未进入主干」状态与续传断言。

### [minor] 评审 B-20（dependsOn 缺 231、类型表漏 248/254）已修复：231 已入 dependsOn，类型表已补齐 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-232-needs-attention-divergence-uncertain-session.md:10
- 证据：B-20 曾指出 232 的 AC#6 依赖 231 的同步中心界面但 dependsOn 缺 231，且技术笔记的类型清单漏了 248/254。现 dependsOn 为 [ADMIN-US-229, ADMIN-US-230, ADMIN-US-231]，类型表（技术笔记第 87 行）已登记 ADMIN-US-248 `quota-exceeded`、ADMIN-US-254 `branch-transferred` 等。
- 建议：已修复，可销账（248/254 自身 dependsOn 是否补 232 不在本分块文件内，另行核对）。

### [minor] 评审 B-40（dependsOn 缺 229/231/234）已修复：三项均已补入 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-235-after-merge-local-landing.md:10
- 证据：B-40 曾指出 235 的搬迁复用 229 的重放写入口与首推登记、AC#4 出路来自 234 导出与 231 放弃，但 dependsOn 只有 230/232/212。现 dependsOn 为 [ADMIN-US-212, ADMIN-US-226, ADMIN-US-229, ADMIN-US-230, ADMIN-US-231, ADMIN-US-232, ADMIN-US-234]，三项全部补入且不成环。
- 建议：已修复，无需处理，可销账。

### [minor] 评审 E-27（dependsOn 缺 230）已修复：230 已补入 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-252-offline-start.md:10
- 证据：E-27 曾指出 AC#4 的「先拉取」依赖 230 的自动带入，dependsOn 没有 230。现 dependsOn 为 [ADMIN-US-229, ADMIN-US-230, ADMIN-US-237, ADMIN-US-249]。
- 建议：已修复，无需处理，可销账。

### [minor] 评审 C-02（238 缺 226 依赖）已修复：226 已入 dependsOn — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-238-team-space-entity-pages.md:10
- 证据：C-02 曾指出 237、238 以 ADMIN-US-226 的技术验证（V1）为前提但 dependsOn 均无 226。现 238 的 dependsOn 为 [ADMIN-US-224, ADMIN-US-226, ADMIN-US-237]，且「前置的平台能力」与交付阶段均写明 V1 不通过时暂停开工。
- 建议：已修复，可销账（237 不在本分块，另行核对）。

### [minor] 评审 E-32 部分修复：dependsOn 已补 232/242/256，仍缺 229、235 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-253-branch-management.md:10
- 证据：E-32 建议 253 补 229（首次推送登记，AC#2/#3/#5 的「已推送」前置）、232、235（AC#4「拉取并回到主干」的合并后落地）、242、256。现 dependsOn 为 [ADMIN-US-230, ADMIN-US-232, ADMIN-US-242, ADMIN-US-249, ADMIN-US-256]，232/242/256 已补；229 与 235 仍未登记，AC 与技术笔记对二者的使用关系不变。
- 建议：dependsOn 补 229 与 235。

### [minor] 评审 F-29 部分修复：dependsOn 已补 226，仍缺 249/250/232；AC#6 的「请求合并」过渡未标注 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-261-direct-push-to-main.md:10
- 证据：F-29 建议补 226、250、249、232 并把 AC#6 写成「262 交付前沿用现有入口、交付后改用请求合并」。现 dependsOn 已含 ADMIN-US-226；但 249（位置规则「接在 249 的保存即得名上」改其状态推导）、250（推送段/独占段）、232（待确认记录）仍缺；AC#6 仍是「可沿用现有入口创建变更请求」而未标注 262 交付前后的差别。
- 建议：dependsOn 补 249/250/232；AC#6 改为「262 交付前沿用现有入口、交付后改用请求合并」。

### [minor] 评审 D-08 部分修复：dependsOn 已补 233，仍缺 234 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-244-self-serve-team-space-lifecycle.md:10
- 证据：D-08 指出 244 交付步骤依赖 233 已合入、AC#6 依赖 234 的界面（退出确认的导出修改清单、「此设备上的数据」清除），dependsOn 却只有 241/243/220。现 dependsOn 为 [ADMIN-US-220, ADMIN-US-233, ADMIN-US-241, ADMIN-US-243]，233 已补；234 仍未登记，AC#6 对它的使用不变。
- 建议：dependsOn 补 234。

### [minor] 指定审核人名单（stage.reviewers）已实现并被证据声明验证，但 In Scope 与全部 AC 均未声明该能力 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-216-multi-level-approval.md:26
- 证据：代码 `server/governance.ts` 第 283 行按 `stage.reviewers`（指定审核人名单）校验批准资格，验收证据行也声明「engine 与三端浏览器分别验证……指定审核人列表及伪造阶段请求拒绝」。但 In Scope 只写「每阶段所需角色和人数」，7 条 AC 均无「指定审核人」相关的前置与预期（AC#2 只覆盖人数门槛）。属「代码已实现但需求未标注」的 traceability 缺口；评审 2026-11-30 的 357 条发现未覆盖这一点（其 C-32/D-03 讨论的是 241/243 对名单的使用，非 216 自身的范围缺失）。
- 建议：In Scope 补一条「阶段可指定审核人名单」，或删去证据中的相应表述，二选一使需求与证据对齐。

### [minor] 266 dependsOn 缺 ADMIN-US-259/240/258/265，其 AC 断言由这些故事交付的界面与文案 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-266-personal-space.md:10
- 证据：AC#1 断言「审计页把它显示为可读的『创建了个人空间』，不是『未登记的事件』」——审计页与事件文案登记表由 ADMIN-US-259（阶段 5）交付（266 技术笔记第 87、108 行自己写明要在 259 的 client/audit-text.ts 登记、完备性测试拦漏登记）；AC#1 还断言 240 的引导页排布；AC#2 断言 258 的版本呈现（「标『直接推送』…（ADMIN-US-258 的呈现）」）；AC#3 断言 265 的铃铛与在线成员不渲染。dependsOn=[226,234,238,242,244,248,261] 均未列。与既有评审 C-25/F-19 同款问题，但 266 不在其覆盖名单内（F-44 只提缺 AC，未提 dependsOn）。按阶段顺序 259/240/258/265 都在 266 之前，实际影响有限。
- 建议：dependsOn 补 259/240/258/265，并与 C-25/F-19 同款缺口一并整改。

### [minor] AC#1 前置写「部署分三种」却列出四种部署/账号情形 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-240-first-use-guidance-empty-states.md:55
- 证据：「部署分三种：已开放自助创建、未开放（上限为 0）、上限为默认的 5 个、本账号自助创建过 5 个且都已退出或被移出」——实际是四种情形（第四种是『已达上限』）。这是按 C-26 建议补入『已达上限』情形后残留的计数不一致，预期结果里「已达上限」的断言（已创建 5 个、上限 5 个、入口停用）是齐全的，只差前置列的「分三种」二字。
- 建议：把「部署分三种」改为「部署分四种」。

### [minor] 236 capabilities 缺 rxdb:US-313，而正文把 dropStorage 登记在其名下 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-236-local-copy-self-check-repair.md:11
- 证据：前置的平台能力（第 55 行）把「sqlite-wasm 适配器的 dropStorage()」列为已有能力，References（第 144 行）自列「平台能力：US-313 只读检出位（dropStorage() 目前登记在它名下）」——按 CONVENTIONS 平台能力应进 capabilities，但 frontmatter 只有 [rxdb:US-319, rxdb:US-306, rxdb:US-320, rxdb:US-305]。与既有评审 E-08（249/254 缺 US-314/US-319）同款，但 236 未被其覆盖。
- 建议：capabilities 补 rxdb:US-313。

### [minor] 状态变化：G-24/A-10/E-02/A-19/B-41 涉及本分块的部分已修复 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-230-explicit-pull-visible.md:10
- 证据：既有评审称「44 条里只有 260 把 226 写进 dependsOn」（G-24/A-10）、「226 capabilities 只有三项」（A-19）、「236 dependsOn 缺 229/234/239」（B-41）、「249 缺 226」（E-02）。当前文件已修复：230（本行）、249（第 10 行）、266（第 10 行）的 dependsOn 均含 ADMIN-US-226；226 的 capabilities（第 11 行）已补全六项 [US-306, US-314, US-319, US-302, US-320, US-217]；236 的 dependsOn（第 10 行）已补 234/239，且 229 的依赖改写为「按变更写入的入口…由先开工的故事交付」（236 第 90 行），不再硬依赖 229。E-02 建议的「249 dependsOn 加 250」仍未采纳（249 与 250 仍是单向 250→249）。
- 建议：已修复部分可销账；249→250 的边需确认是否按传递依赖处理，若不补请在 249 注明理由。

### [minor] 状态变化：C-30 已修复——241 已把两条服务端约束收紧写入范围、AC#5 与技术笔记 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-241-role-presets-member-management.md:40
- 证据：既有评审 C-30 指出故事把「持有 manage 的自定义成员可降级权限比自己高的人」列为已知行为不改、无决策背书。当前版已把「不能调整或移除权限不是自己子集的成员」「任何成员命令之后空间里至少还有一名六项俱全的有效成员（替换按持有 manage 计的『最后一名管理员』）」写入 In Scope（第 40 行），AC#5 第一场景有对应负例（丙把甲降为编辑者、甲把自己降级均被拒，第 69 行），技术笔记「服务端：收紧 member 的两条约束」（第 94～95 行）给出错误码与文案，decisions.md D-18 同步。C-31（只增权限也使批准失效）现已在背景第 29 行显式标「待产品负责人确认（备选是只在失去审核权时失效）」，决策缺口闭合。
- 建议：已修复，可销账；C-31 待确认项需跟进产品负责人拍板。

### [minor] 状态变化：C-26 已修复——240 改读 244 的只读函数，AC#1 增加已达上限情形 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-240-first-use-guidance-empty-states.md:98
- 证据：既有评审 C-26 指出 240 与 244 对「是否开放自助创建」的信号来源说法不一（公开配置字段 vs 只读函数）。当前 240 技术笔记（本行）已改为「是否开放自助创建，读 ADMIN-US-244 新增的只读函数『本人已创建数与上限』（经 reader.ts，只授给登录用户）：上限为 0 即未开放；已创建数达到上限时『创建团队空间…』保留、停用并写明已创建数与上限」，AC#1 也补入「本账号自助创建过 5 个且都已退出或被移出」的前置与对应预期。
- 建议：已修复，可销账（残留的「分三种」计数问题见 240 AC#1 第 55 行的独立条目）。

### [minor] 状态变化：D-17 已修复——245 与 237 的邀请链接落点统一为 /s，不再有 /join 冲突 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-245-role-based-invite-landing-card.md:94
- 证据：既有评审 D-17 指出 245 曾写「以 /join 为底」并要求 237 的重定向改到 /join，与 237 的「空间列表页 /s」相反，阶段 1～3 之间发出的 /s#join= 链接会失去接受入口。当前 245 技术笔记（本行）已统一为「ADMIN-US-237 已把邀请链接的基地址改为空间列表页 /s，/collaboration 的重定向也保留片段落到 /s。本故事在空间列表页上把预填的接受表单换成落地卡片」，现状段（第 25 行）也承认 237 的改动，两故事不再矛盾。
- 建议：已修复，无需处理，可销账。

### [minor] 状态变化：D-18 部分修复——默认角色口径已复用 protectionOf()，dependsOn 仍缺 243 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-245-role-based-invite-landing-card.md:100
- 证据：既有评审 D-18 指出 245 自己写「由当前审批策略的阶段数得出」而未复用 243 的 protectionOf()，且 dependsOn 缺 243。当前技术笔记（本行）已改为「用 ADMIN-US-243 新增的 protection.ts 里的 protectionOf() 由当前审批策略得出档位：直接推送（零个阶段）为合并者，需要审核与多级审批为编辑者（C10）」。但 frontmatter dependsOn=[202,233,237,241,244] 仍无 ADMIN-US-243，而 AC#1 的前置「一个主干保护为直接推送，一个为需要审核」依赖 243 交付的档位配置，门禁拦不住 245 在 243 之前标 Done。
- 建议：dependsOn 补 243。

### [minor] 状态变化：F-35/F-38 大部分已修复——清单项与顺序已定义，AC#3/#4/#7 已补口径 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-263-single-screen-review-merge-checklist.md:113
- 证据：既有评审 F-35 指清单项与顺序无定义、「一屏」无口径、AC#7 提及无预期；F-38 指 AC#3 前置与资格口径不符、出路对非管理员不成立、AC#4 只覆盖一种归入情形。当前版：技术笔记（本行）明确定义条件列表及顺序「变更请求在待审核 → 合并预览是最新的 → 没有未解决的冲突 → 检查通过 → 没有未解除的退回修改 → 必须处理的讨论都已解决 → 各审批阶段满足」；AC#1 写明 1280/375 像素两种视口与窄屏排布；AC#7 补了被提及通知与去重预期；AC#3 编辑者出路改为「看到同样的说明与管理员名单，没有这两个入口」；AC#4 扩为四个空间覆盖归入规则各分支。残留：AC#3 前置仍写「除管理员外没有任何持有审核权的成员」而非「没有任何合格审核者」（C05 修订① 的排除名单会让持有 review 的人也不合格，F-38 第①点未修）。
- 建议：AC#3 前置改为「没有任何合格审核者」。

### [minor] 状态变化：E-40(5) 已修复——「全部成员」筛选现含已被接替的分支 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-254-team-branches-transfer.md:37
- 证据：既有评审 E-40 第(5)点指出「全部成员」筛选只写「同事已归档、已合并的分支」，已被接替的分支（C09 规定对有查看权的成员只读可见）没有地方看。当前 In Scope（本行）已写「『已归档』分区的『全部成员』筛选：同事已归档、已合并、已被接替的分支只读可见」，技术笔记（第 97 行）同步写「已合并与已被接替的进『已归档』分区的『全部成员』筛选」，闭环。
- 建议：已修复，无需处理，可销账。

### [minor] 状态变化：A-17/A-20 部分修复——V7 拆出独立 AC#6 且处置不再 Block 250；V8+V9 仍合并一条 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-226-tech-validation-platform-gap-stories.md:66
- 证据：A-17 指 226 的 V7 处置「250 保持 Blocked」与计划「停用撤销按钮照常交付」相反；当前 AC#6（本行）已改为「ADMIN-US-250 的撤销边界那条 AC 在平台交付撤销开关之前标有保留，其余 AC 照常交付」，V7 处置（第 107 行）同步，矛盾消解。A-20 指 AC 表合并多项去留不同的验证：现行版已把 V7 拆出独立 AC#6，但 V8+V9 仍合并为 AC#5 一条（第 65 行：搜索与活动索引、备份恢复五项目共一个状态格），其去留不同（V8 搜索不通过→247 Blocked；V9 不通过→268 Blocked），「搜索通过、备份不通过」时该行仍无法如实标记。另 263 的自动合并现已绑定开启时来源头并在来源新版本时清标记（263 技术笔记第 160～163 行），F-37「开启者未看过的新内容以开启者名义合并」的主场景闭合（新内容必经新版本上传触发清标记），但「绑定预览」的推荐口径未全采纳。
- 建议：把 V8+V9 拆成两条 AC 各自标状态；263 的「绑定预览」口径需确认是否按 F-37 推荐采纳。

### [minor] 239 依赖 ADMIN-US-225 夹具「直接造版本」，但 225 未定义该能力、dependsOn 也没有 225 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-239-first-load-offline-import-local.md:141
- 证据：技术笔记第 141 行要求 AC#1～AC#3 的「主干版本多于两页（>200 个）」空间「由 ADMIN-US-225 的夹具服务直接造版本，不经界面逐个合并」。但 225 的 In Scope 与技术笔记（角色夹具与种子一节，第 85～90 行）只定义五角色账号、两个空间与追加非成员账号，没有任何「批量造版本」的路由或说明；239 的 dependsOn（第 10 行）也不含 225。AC#1 的验收环境在 225 的范围内造不出来，实施 239 时要么回头改 225（其 AC 已冻结为 Backlog 交付物），要么在 239 里另写一套造版本脚本，两处口径可能漂移。
- 建议：在 225 的夹具一节补一条「按需批量造主干版本」的路由说明，并让 239 的 dependsOn 加 225。（本条为原始 minor 记录，升级版见 major 分组的 escalation 条目。）

### [minor] 215 实现文件段未登记当前 Presence 实现入口且未注明为原实现入口：chrome.ts（presence() 下拉）在 215 与 219 均未登记，discussion.ts/pr-view.ts 全文无 presence 代码；workspace-feed.ts 在 ADMIN-US-219 实现文件段有登记，故缺口主要在 215 自身清单与 chrome.ts — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-215-presence.md:55
- 证据：故事自 2026-11-18 起（ADMIN-US-219）在线状态已改为 Realtime Presence，代码实现在 client/workspace-feed.ts（sessionsOf、trackPresence 载荷）与 client/chrome.ts（presence() 下拉），但实现文件段仍只列 server/discussion.ts、client/mount.ts、client/pr-view.ts（原实现入口）。证据区自述的「2026-11-18 起改用 Realtime Presence」与实现文件清单对不上，按清单复验会找错入口（discussion.ts 是评论锚点实现）。
- 建议：补列 workspace-feed.ts 与 chrome.ts，或注明该段为原实现入口。

### [minor] 250 体量与 258/259 相当、含三类能力，却没有「交付阶段」表 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md:64
- 证据：根 CONVENTIONS 规定大故事用「## 交付阶段」表分段。既有评审 F-15 以同一理由点名 258/259，但 250（230 行、9 条 AC，含锁与通道、跟随与遮罩、撤销边界三类可独立交付的能力）同样没有交付阶段表；229、234、239、243、262 都有。撤销边界一节还按 V7 结论有条件交付（技术笔记第 180 行），没有分段表时实现 PR 无法按阶段逐步标 AC，任一段卡住整条无法关闭。
- 建议：为 250 补「## 交付阶段」表，按三类能力分段并标注各段 AC。

### [minor] G-24 部分修复：229 的 dependsOn 补了 250，仍缺 ADMIN-US-226 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-229-explicit-push.md:10
- 证据：既有评审 G-24 点名 229 等故事依赖 226 的验证结论却未写进 dependsOn。当前 229 的 dependsOn 已补 ADMIN-US-250（A-41 已修复），但 226 仍未列入；技术笔记「需要先验证的假设」（第 148～151 行）写明超限分批（步骤三）「开工前要有…结论」，V5 结论不通过时 AC#7 拆成后续故事、故事按步骤二交付。交付阶段与 AC 的走向由 226 的结论决定，门禁却看不到这条依赖，229 可能在 V5 结论未出时标 Done 后才改 AC。
- 建议：dependsOn 补 226。

### [minor] D-26 部分修复：247 的 dependsOn 补了 226/242/250/265，仍缺 ADMIN-US-231 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-247-team-space-search-dashboard.md:10
- 证据：既有评审 D-26 建议 dependsOn 补 226、231、242、250、265。当前已补 226、227、242、250、265，但 AC#3 的操作「点未推送与待拉取分别打开同步中心的待推送与待拉取清单」、AC#4 的同步状态区依赖 231 交付的同步中心，231 仍未列入 dependsOn 或 References 的前置清单。阶段顺序（231 阶段 2、247 阶段 7）使实际交付安全，但产品门禁只认 dependsOn，231 若被裁剪则 247 的 AC#3/AC#4 无从验收。
- 建议：dependsOn 补 231（或把 References 中的「相关」升为前置清单）。

### [minor] F-12 部分修复：258 的 dependsOn 补了 230/231/235/250，仍缺 227/237/242 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-258-version-history-compare-restore.md:10
- 证据：既有评审 F-12 建议 dependsOn 补 227、230、231、237、242、250。当前已补 230、231、235、250，但 227（内核与 testid 契约，技术笔记第 115 行登记 testid）、237（空间路由与「历史与审计」分区宿主，第 95 行）、242（space-features.ts 登记历史页与恢复入口，第 110 行）仍只在 References「相关」里。技术笔记把它们当事实前提（改的是 227 的契约、237 的宿主、242 的权限表），门禁却判断不出，258 可能在它们之前被标 Done。
- 建议：dependsOn 补 227/237/242。

### [minor] F-41 部分修复：AC#1 已补 244 遗留通知，但 243/245/248 类别仍无 AC 断言铃铛呈现 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-265-review-inbox-notifications-presence-in-shell.md:47
- 证据：既有评审 F-41 建议 AC#1 补「铃铛里能看到 243、254、244 产生的类别」并补 C07「同一事件只进一个入口」的反例。当前 AC#1 已含 244 的成员离开遗留通知（丁的「移交」「关闭」场景，已修复部分），但 In Scope 第 47 行承诺呈现的 ADMIN-US-243（主干保护变更）、245（邀请被拒绝）、248（用量接近上限）三个类别没有任何 AC 断言其文案、去向与已读行为；AC#3 也仍无「收件人此设备有未推送修改时同一事件只进需要处理、不计入铃铛未读」的反例（技术笔记第 111 行互斥规则无 AC 承载）。
- 建议：AC#1 补 243/245/248 三类通知的文案、去向与已读断言，AC#3 补互斥反例。

### [minor] G-01/Q1 部分解决：D-14 已记录 2026-11-30 八项方向确认，实施口径与契约待确认项仍未拍板 — rxdb-admin-template/requirements/decisions.md:112
- 证据：既有评审 G-01（Q1）要求先拍板再开工。当前 D-14 第 112 行已写入「2026-11-30 产品负责人按推荐确认『先定的方向』八项，D-14～D-24 的方向由此定案」，roadmap 第 14 行同步更新，两条文档一致；但「实施口径」与契约「下一版规则」点名的待确认项（如 C-18 的导入分批、E-15 的单编辑标签页基线、F-37 的自动合并绑定预览）仍按推荐写成、逐项确认，评审里的 62 项「待确认」没有落账。
- 建议：在 decisions.md 或计划里为已确认项建一张逐项清单（含确认日期与结论），避免各分片重复发现同一批待确认。

### [minor] B-28 已修复：「仅在此设备」（分支状态）与「只存在于此设备」（修改标识）已明确区分 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-234-device-only-content-protection.md:28
- 证据：既有评审 B-28 指出一个词指两件事。当前第 28 行已明确「『仅在此设备』只作分支状态词（C09，云端尚未登记），不用来修饰修改」，AC#3 也改为芯片只显示「未推送 2」、上下文条与待推送区写「未推送 2 项，只存在于此设备」，与 C09、ADMIN-US-249 的芯片语义不再冲突。
- 建议：已修复，可销账。

### [minor] A-39 已修复：超限分批改在独占段内执行，拆分期间挡住其他标签页的保存 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-229-explicit-push.md:139
- 证据：既有评审 A-39 指出「放弃→按批重放」期间并发保存会被重放静默覆盖。当前技术笔记第 139 行已改为「进入 ADMIN-US-250 的独占段。拆分期间工作树被整体改写，其他标签页的保存必须挡住」，AC#7 的预期也写明「期间实体页被遮罩」；续做（第 145 行）只完成本机拆分、上传仍由用户再点推送，消除了「重开放即自动上传」的歧义。
- 建议：已修复，可销账。

### [minor] D-02 已修复：合格审核者警告增加「恰好等于所需人数」分支，单人空间举例不再矛盾 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-243-space-settings-protection-stages.md:123
- 证据：既有评审 D-02 指出公式不排除作者导致举例（单人空间）反而不报警告。当前第 123 行已新增「恰好等于所需人数时另作提示：这几人自己发起的变更请求在该阶段凑不齐人数（不能审核自己的变更请求）；初始化的默认策略在只有管理员一人的空间里就是这种状态」，公式与举例矛盾已消除，作者排除的警示通过恰好等于分支覆盖。
- 建议：已修复，可销账。

### [minor] A-03 已修复：AC#2 的操作补上了两次运行之间的改权限与加回审核阶段步骤 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-225-fullstack-acceptance-base-evidence-continuity.md:61
- 证据：既有评审 A-03 指出 AC#2 两次运行种子之间没有修改步骤、预期无法触发。当前 AC#2 的操作已改为三步：「运行开发种子；管理员改一名成员的权限，并给直接推送空间加回一个审核阶段；再运行一次开发种子」，预期也写明第二次运行不新增账号/成员/空间、改动保持原样，与技术笔记的幂等设计（policy 带 expectedVersion: 1）对上。
- 建议：已修复，可销账。

### [minor] 状态变化：既有评审 A-31 已修复——dependsOn 从 [225,227] 补上 229/230/237/238/249 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-228-terminology-switch-e2e-migration.md:10
- 证据：A-31 指出交付阶段第 2 步要求等五条新界面故事合入才能标 Done，而 dependsOn 只写了 225、227。提交 fd28615f/76782eb5 后 frontmatter 已改为 [ADMIN-US-225, ADMIN-US-227, ADMIN-US-229, ADMIN-US-230, ADMIN-US-237, ADMIN-US-238, ADMIN-US-249]，与交付阶段一致，豁免清单清空前不会关闭。
- 建议：已修复，可销账。

### [minor] 状态变化：G-24 残留——233 的 dependsOn 仍缺 226，但其 AC#1 关闭明确取决于 226 的 V1 补充观测结论 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-233-permission-change-feedback.md:10
- 证据：本次批量修复把 237、248、256、268 的 dependsOn 补上了 226，但 233 漏掉：本文件第 62 行「前置的平台能力」写明「需在 ADMIN-US-226 验证（随 V1 的补充观测）：授权快照变化时三端 EntityList 对已打开的编辑对话框是保留……若会关闭并丢弃输入，AC#1 的最后一句……标 ⚠️」，ADMIN-US-226 第 117 行也已登记这项观测，两处互相指向而 dependsOn 图上没有这条边。另外 B-24（dependsOn 缺 234/235/242）已修复：现为 [231,232,234,235,241,242]。
- 建议：dependsOn 补 226。

### [minor] 状态变化：E-19 部分修复——dependsOn 已补 232、237，仍缺 250 与 229 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-251-upgrade-existing-tasks-ledger-pending.md:10
- 证据：既有评审 E-19 指出 dependsOn 只有 [249,221]。现改为 [ADMIN-US-221, ADMIN-US-232, ADMIN-US-237, ADMIN-US-249]：232（AC#4 的待确认请求转换）与 237（空间级解锁记录）已补。但第 103 行「进入空间时的补数与定位（开库，在 ADMIN-US-250 的独占段内，带遮罩）」依赖 250 的跨标签页锁，第 116 行未完成上传的入口「按 ADMIN-US-229 改到确认条」依赖 229，两者仍未进 dependsOn（References 只列为同批）。
- 建议：dependsOn 补 250 与 229。

### [minor] 状态变化：F-50 部分修复——dependsOn 已补 226；AC#1 前置仍未写「226 V9 通过」这一开工条件 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-268-backup-restore-cloud-reconcile.md:10
- 证据：既有评审 F-50 指出 dependsOn 缺 226 且 AC#1 无条件要求「任一空间」导出备份，与技术笔记「V9 不通过时保持 Blocked、备份页只有说明」矛盾。现 dependsOn 已补 226（[226,234,236,267]），但 AC#1（第 64 行）的前置仍是无条件的「编辑者在一个需要审核的团队空间与自己的个人空间各有 3 项未推送修改……点导出备份」，V9 通过这一开工前提仍只写在背景第 24 行，AC 层没有反映；团队空间备份仍经 267 绑在阶段 8 的整体确认上（F-50 的第三点未动）。
- 建议：AC#1 前置注明「226 V9 通过」；F-50 第三点（团队空间备份与 267 的绑定）需确认是否放宽。

### [minor] 状态变化：F-05/F-06 已修复——AC#3 补上对已被接替分支的服务端拒绝负例，「更新前的历史」改由 256 自己交付 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-256-update-branch-local-or-unreviewed.md:74
- 证据：既有评审 F-05 指出「已被接替的分支不能再推送、送审」没有任何 AC 归属，F-06 指出 AC#3 的「更新前的历史」页面由阶段 5 的 258 交付、256 在阶段 4 无处验收。现 AC#3（第 74 行）含「我绕过界面向原分支上传一个版本，并为原分支新建变更请求→两次直接调用都被服务端拒绝并写明分支已被接替」，且「更新前的历史」改从 256 自己的更新结果提示或分支芯片下拉打开（技术笔记「更新前的历史」条），不再依赖 258 的版本列表页；AC#8 另有四角色绕过界面矩阵。两条评审发现随 fd28615f/76782eb5 修复。
- 建议：已修复，可销账。

### [minor] 状态变化：F-21/F-22/F-23 已（部分）修复——AC#4 补被持有分支的归档/删除停用与恢复、移除时仍打开的拦截，AC#6/#7 补改名/上限/重建失败，范围边界矛盾已消除；F-22⑥ 的未推送数上报方式其实也已在技术笔记第 153 行写明，未落 AC 的只剩 F-22⑦（AC#6 仍一条装改名与移除） — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-260-worktree-parallel-editing-management.md:76
- 证据：既有评审 F-21 指出「被额外工作树持有的分支不能归档或删除」两个故事互相指向、没有 AC：现 AC#4 前置含「在分支页对乙点归档与删除」，预期「乙的归档与删除入口停用但可聚焦，读屏读出先移除工作树；移除『热修』后……归档与删除恢复可用」。F-22 的移除时仍打开（AC#6「标签页二仍开着时点移除→被拦下」）、重复打开（AC#2 第三个标签页）、重名与上限（AC#1、AC#7）均有落点。F-23①的 In/Out of Scope 字面矛盾已修：Out of Scope 第 51 行现为「平台交付『可写检出位内导入提交』后另立故事放开；本故事只交付停用说明与出路」，AC#7 前置的四种情形也不再包含与 226 V10「本轮不交付时入口不出现」相悖的「结论为本轮不交付」情形。F-22⑥（被持有分支的未推送项数来源）其实已在技术笔记第 153 行写明（工作树标签页每次本机写入与每轮命令后把 ↑N 写回本机记录并发 changed，第 151 行监听 changed 重算）。
- 建议：把 AC#6 的改名与移除拆成两条 AC（F-22⑦）；其余可销账。

### [minor] 状态变化：F-39/F-40 部分修复——沿用判定写明规范化比较口径与记法，开关开启/关闭进 AC#1；AC#4 仍单行装五场景未拆 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-264-keep-approvals-on-clean-advance.md:88
- 证据：既有评审 F-39 指出「来源侧净变更与冲突选择完全相同」没有比较口径、与 C04「批准指向同一份预览」冲突。现技术笔记「沿用的判定」（第 88~95 行）给出五条判定：冲突选择按 resolutions 规范化后相等、字段级修改按 changes 规范化后相等（记录、操作、字段新值与被替换的旧值）、起点与来源头相同，记法为预览行增加「批准基准」列、批准行不改写不复制，validApproval() 改比对基准，界面说明写明「审核者批准时看到的主干，可能已经不是合并时的主干」——三项均落。F-40 部分落：AC#1 补了「开启开关并保存；之后再关闭一次」与直接推送档（AC#6 改为直接推送时开关同次保存关闭、改回后仍是关闭），但 AC#4 仍是单行装五个场景（F-40⑤ 未拆）、独立安全评审的结论登记位置仍未进 AC（F-40⑥）。
- 建议：AC#4 按五场景拆分；补独立安全评审结论登记位置的 AC 表述。

### [minor] 阶段 1/2 故事顺序与计划「按依赖先后列出」的顺序不一致，且未说明顺序无含义 — rxdb-admin-template/requirements/roadmap.md:23
- 证据：plans/sync-workbench-redesign-tasks.md 第 244、252 行声明「各阶段的故事按依赖先后列出」：阶段 1 为 227→237→238→249→250→230→229→228（228 注明「用例迁移与功能并行，最后标 Done」），阶段 2 为 231→232→251→234→235→239→236→252。roadmap 阶段 1（第 23～30 行）把 228 排在第 2 位、229/230 对调，阶段 2（第 32～43 行）把 251 提到最前，且没有任何一句说明顺序无含义。按 roadmap 的顺序取故事开工会违背计划的依赖序：228 依赖 229/230/237/238/249 交付后的新术语与入口（既有评审 A-31 也确认），若照 roadmap 把它当第 2 条交付，Done 条件与依赖序都对不上。既有评审 G-30 只指出门禁不核对计划与 roadmap 的阶段「成员」是否一致，未指出同阶段内的顺序差异。
- 建议：roadmap 加一句「阶段内顺序以计划的依赖序为准」，或直接对齐计划顺序。

### [minor] G-25 只修了一半：roadmap 第 141 行仍写「平台交付之前协作包保持现状」，与同文档第 10 行的新口径自相矛盾 — rxdb-admin-template/requirements/roadmap.md:141
- 证据：评审 G-25 指出三处「平台交付之前协作包保持现状（D-11 第 3 条）」需改为「协作包按 D-14 蓝图演进」。修订只改了第 10 行（现在写「协作包随下面这批故事演进（D-14 修订 D-11 第 3 条）」），第 141 行（Supabase 接入标准化节）与 future-requirements.md 第 86 行（「平台交付并解锁之后，另立 Admin 故事把协作服务端迁上去；在那之前协作包保持现状」）仍保留被 D-14「修订或取代」的旧口径。同一文档现在两处说法相反：一个说协作包随新批次演进，一个说保持现状。实现者只读第 141 行会得出「新批次不动协作包」的方向性误判。
- 建议：同步改第 141 行与 future-requirements.md 第 86 行为 D-14 新口径。

### [minor] D-16 新增「ADMIN-US-250 的撤销边界那条 AC 标有保留，其余照常交付」——「标有保留」机制不受产品门禁支持，是评审 E-09/A-17 根因在决策层的扩散 — rxdb-admin-template/requirements/decisions.md:138
- 证据：这是评审后新增的句子（基线无此句）。E-09/A-17 已核实：产品门禁 check-requirements.mjs 要求 Done 故事的 AC 全部 ✅，没有候选豁免，「标有保留（⚠️）」的 AC 会让 250 停在 In Review、连带卡住下游。CONVENTIONS.md 第 28 行（Done 要求 AC 全 ✅）与第 39 行（新增候选 AC 等格式须先补门禁支持与回归夹具）都与此相抵。现在这条「不能兑现的交付口径」被写进了决策层，而评审给出的三种处置（226/计划/250 统一说法、AC#7 拆开）没有一个落到 D-16 文本里。
- 建议：按评审三种处置之一改写 D-16 该句（推荐「AC#7 拆开、其余照常交付」），或先补门禁对「保留」状态的支持再写进决策层。

### [minor] 修订后的 Epic 007/008/010 目标行写「不通过时保持 Blocked」，与 D-23 和 roadmap 的「改/标 Blocked」矛盾，且故事当前是 Backlog，「保持」不成立 — rxdb-admin-template/requirements/epics/ADMIN-EPIC-007.md:26
- 证据：三处均为评审后新增文本：ADMIN-EPIC-007.md:26（247「不通过时保持 Blocked」）、ADMIN-EPIC-008.md:25（260「否则保持 Blocked」）、ADMIN-EPIC-010.md:23（268「不通过保持 Blocked」）。D-23（decisions.md:205）口径是「保持 Backlog，ADMIN-US-226 给出不通过结论后按其处置改 Blocked」，roadmap 第 66/84 行同样写「标/改 Blocked」。评审 D-28 已建议统一为「改」，修订只改了 roadmap 没改 Epic 目标行。另外 A-11 的待确认（门禁目前不让 Backlog 史诗下有 Blocked 故事）尚未拍板，这三句还预设了该放宽已生效。
- 建议：三处 Epic 目标行统一为「改/标 Blocked」口径，并与 A-11 待确认一并拍板。

### [minor] D-21 与 ADMIN-US-244 AC#2 确实未写名额用尽后的出路（D-10 评审要求的「部署者调高上限」）；但「全需求集里没有『部署者调高上限』这一条」不准确——plans/sync-workbench-redesign-tasks.md 第 542 行待确认决策表的推荐列已有「用满只能等部署者调高」，只是它不在 D-21/AC#2 这两个定案文本里，用户侧界面文案（244 AC#2）也仍无出路 — rxdb-admin-template/requirements/decisions.md:187
- 证据：评审 D-10 的待确认明确：若坚持终身计数，「至少在 AC#2 写明名额用尽后的出路（部署者调高上限）」。修订后的 D-21 选择了终身计数（「已归档的计入」），但该句没有提到名额用尽后的出路；ADMIN-US-244 AC#2（故事第 74 行）也只写「保留、可聚焦但停用，写明已达上限 5 个」，全需求集里只有「部署者可以把上限设为 0 关闭自助创建」（244 第 62 行），没有「部署者调高上限」这一条。名额用尽后用户侧与运维侧的出路均无文本承载。
- 建议：在 D-21 与 244 AC#2 各补一句「名额用尽后由部署者调高上限」的出路说明。

### [minor] 能力矩阵 US-201 行仍写「会话由协作包 AuthSession 持有」，未随 US-223 更新为平台会话层之上的口径，与同表第 37 行和 D-10 第 2 条不一致 — rxdb-admin-template/requirements/capability-matrix.md:18
- 证据：US-223 已 Done（已核实协作包 client/session.ts 实际 `new SupabaseSession(...)` 建在 `@aiao/rxdb-adapter-supabase/session` 平台会话层之上，平台 US-237 Done）。本表第 37 行与 D-10 第 2 条的现文都是「AuthSession 建在平台会话层 SupabaseSession 之上」，而第 18 行描述的是 US-223 之前的持有关系。同一张表对当前会话归属给出两种描述。G-36 只覆盖了验收列用词，未覆盖这一处状态行内容过时。
- 建议：第 18 行改为与第 37 行一致的口径。

### [minor] D-15 新增句「『需要处理』收影响本机未推送内容…」缺定义引号，「收影响」成病句，验收与契约写作者读不懂定义边界 — rxdb-admin-template/requirements/decisions.md:127
- 证据：该句是评审后新增文本。按上下文应为「「需要处理」收「影响本机未推送内容、或本机发出而结果未确认的请求」等要在这台设备上处置的事」，即「收」=收录、定义部分需加引号。现文缺引号后「收影响本机未推送内容」被读成动宾短语「收影响」，语义断裂。这条恰好是「需要处理」的正确定义（C07 计量与 232 都依赖它），定义表述含混会直接影响契约条款的理解。
- 建议：补引号并改为「收「影响本机未推送内容、或本机发出而结果未确认的请求」等…」，消除「收影响」歧义。

### [minor] 产品 reviews/README 仍写「本目录只保留旧记录（目前没有）」，与目录里新增的 357 条设计评审文件及 CONVENTIONS 的归属规则不符 — rxdb-admin-template/requirements/reviews/README.md:5
- 证据：本目录实际存放 requirements-design-review-2026-11-30.md（3280 行、357 条发现），它不是「早先写下的旧记录」，也不是 CONVENTIONS.md 第 11 行规定的 RV 记录（RV 在仓库根 requirements/reviews/<projectKey>/）。设计评审文件这一新类型在该目录既无 README 说明、也无 CONVENTIONS 登记位置，读者无法判断它该在哪里建、关闭后如何归档。评审 G-31 只涉及 RV「通过」结论的登记位置，未覆盖这份文件本身的归属登记。
- 建议：更新 README 说明设计评审文件的类型与用途，并在 CONVENTIONS 登记其建档与归档规则。

### [minor] epic-016 YAML 为 Done，但「目标」六条全部未勾选 — requirements/epics/epic-016-local-change-workbench.md:92
- 证据：frontmatter 第 3 行 status: Done，而第 92～97 行六条目标全部是 `- [ ]` 未勾选，且每条目标点名的故事（US-230、US-231、US-232、US-233、US-316、US-317、US-318）在 status-overview 中均已 Done、roadmap 批次 10 各步骤也标「已交付」。对照 epic-002（Done 且 5/5 目标勾选）与根 status-overview 第 292 行「Epic 关闭还须满足其当前承诺目标和实际发布验收」，Done 的 Epic 应把已达成目标勾上，否则读者无法区分「目标已达成」与「目标被放弃」。
- 建议：勾选已达成的六条目标（或写明被放弃的部分）。

### [minor] 即办清单仍写批次 8/9/10/11「待 owner 评审合入」，与 YAML 状态及同一文件的批次表「已交付」矛盾 — requirements/roadmap.md:48
- 证据：第 44～55 行「即办清单」写「批次 8、9 的 6 条故事 AC 全部通过，待 owner 评审合入」「批次 10 的 9 条故事……待 owner 评审合入」「批次 11 两条故事待 owner 评审合入」，且第 46 行自称「当前分支 supabase-log-access-baseline 上的计划」（当前分支是 admin-template）。这些故事的 YAML 已全部 Done（status-overview 第 103、118、120 行等），本文件第 147～176 行的批次 8/9/10/11 表格也逐行标「已交付」。同一文档内两份结论相反；按根 CONVENTIONS「过程留档的去向」，该节应删除或改写为已完成事实。
- 建议：删除该节或改写为已完成事实（批次表已标「已交付」）。

### [minor] 目标「关系模型的推拉同步」未勾选，但其点名的 US-037/038/227/228 已全部 Done — requirements/epics/epic-004-future-features.md:36
- 证据：第 36 行目标「跨仓推送按外键依赖排序，多对多关联与双向一对一能同步，dev-rxdb-supabase 有关系数据的端到端演示」仍未勾选；对应故事 US-037（外键依赖排序）、US-038（双向一对一断环）、US-228（多对多）、US-227（关系数据 demo）在 status-overview 与 roadmap 批次 9 中均已 Done、roadmap 批次 9 表逐行标「已交付」。勾选框要么补勾，要么写明仍未满足的部分，现状会被读成「该目标还没做完」。
- 建议：补勾该目标，或写明仍未满足的部分。

### [minor] 「当前交付」叙述过期：US-223/224 已 Done，仍写「尚未合并，不标 Done」 — requirements/epics/epic-004-future-features.md:41
- 证据：第 40～41 行写「2026-10-28 owner 授权完成 US-223 / US-224……两条故事待评审，AC 全部通过……尚未合并，不标 Done」。US-223（UPDATE 落库语义）与 US-224（级联删除变更日志）现在均为 Done（status-overview 第 122～123 行），roadmap 批次 3 也已收尾。这是带日期的过程叙述留在 Epic 正文里，违反根 CONVENTIONS「只写当前结论」；且「尚未合并，不标 Done」与五态定义「Done 在实现 PR 内直接标，合并即生效」的现行口径相反。
- 建议：删除该段过程叙述或改写为当前结论。

### [minor] Done 故事实现文件清单指向已删除的 switch_transaction_id.ts — requirements/stories/adapter/US-201-sqlite-adapter.md:47
- 证据：第 47 行「实现文件」与第 40 行技术笔记都写 `packages/rxdb-adapter-sqlite-core/src/version/switch_transaction_id.ts`（事务 ID 切换），但该文件已被 PR #122（ac4b092d「重构 worktree 功能」）删除，当前目录下是 execute_switch_actions.ts / switch_branch.ts / switch-result.utils.ts 等。能力本身存在（分支切换已交付并被 epic-006 引用），属重构后文档未随迁移；读者按实现文件找入口会扑空。
- 建议：把实现文件与技术笔记的路径更新为现行文件（switch_branch.ts 等）。

### [minor] 脚本路径漏写 apps/dev-rxdb-p2p/ 前缀，与同文件第 115 行自相矛盾 — requirements/stories/future/US-713-p2p-admin-console.md:106
- 证据：第 106 行写「`scripts/admin-secrets.mjs | wrangler secret bulk`」「`scripts/dev-vars.mjs` 写入……`scripts/e2e-admin-user.mjs` 在 Worker 启动前建好管理员」，但仓库根 scripts/ 下没有这三个文件；同文件第 115 行「实现文件」正确写为 `apps/dev-rxdb-p2p/scripts/`（supabase-stack.mjs、dev-vars.mjs、e2e-admin-user.mjs、admin-secrets.mjs 确实都在该目录）。读者按第 106 行的路径复现部署/接线步骤会找不到文件。
- 建议：第 106 行补 apps/dev-rxdb-p2p/ 前缀。

### [minor] 267 的 dependsOn 漏列 242/237/250 属实（三者交付物均被直接改动，只在 References 列为「相关」），但「261 列 249/250」的惯例例证不成立，且经 266/246 传递闭包故事级排期已被覆盖；实际缺口是步骤一未把 250 记为依赖（却在其独占段内执行并改其占用表）与依赖图看不到交叉改动 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-267-migrate-local-data-into-personal-space.md:10
- 证据：当前行为：dependsOn 为 [204, 222, 234, 239, 246, 247, 266]，但技术笔记与实现文件明确要改 242 持有的 `space-features.ts` 及其契约测试（登记「备份页」行、给适用空间加第三种取值「只限个人空间」，第 132/160 行）、237 持有的 `client/space-directory.ts`（加 `backup` 段，第 132/159 行）、250 的占用表（加「搬入本机数据」行并在其独占段内执行，第 112 行）。为什么错：这组故事的 dependsOn 惯例是「改动对方文件即列为前置」（如 246 因扩展 space-features.ts 而列 242，261 因改 branch-state.ts 而列 249/250），267 破坏了这个惯例。失败场景：按 dependsOn 排期或做影响面分析时，267 会被排在 242/237/250 之前开工，届时改动的文件（space-features.ts、space-directory.ts、占用表）尚不存在；依赖图工具也看不出这三条交叉改动。
- 建议：dependsOn 补 242/237/250，且步骤一明确把 250 记为依赖（在其独占段内执行并改其占用表）。

### [minor] 编号相等但内容指纹不同的空间被当作「应用较旧」处置，给用户的刷新指引无法解除该状态 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-246-entity-space-declaration-schema-rollout.md:136
- 证据：客户端判定规定「内置编号 == 空间编号」时再比对内容指纹，不同即按「应用较旧」处理（停拉取、提示「应用有更新，刷新页面后可用」），仅在控制台报配置错误。为什么错：「应用较旧」的两种出路（刷新载入新应用、或按「应用较新」等部署方升级）都解除不了这个状态——刷新加载的仍是同一个应用、同一份内置编号与指纹，用户会陷入「刷新→仍停用」的循环；真实原因是部署清单内容漂移（如绕过指纹门禁发布）。失败场景：部署方发布一份内容变了但编号未提高的清单且空间已登记它（绕过本故事的清单门禁），全体成员拉取被停用并反复看到「刷新页面后可用」，实际永远不可用，且界面上没有任何指向部署方的说明。置信度中等：该状态被指纹门禁与「schema 命令只接受部署清单」双重挡住、属防御分支，但一旦进入则无用户出路。
- 建议：改为独立的配置错误状态与文案（如按「应用较旧」处置但文案写「联系部署方核对数据模式」），或在 AC 中补一条负例。

### [minor] 分批上传期间空间被改为需要审核的处置只写在技术笔记，没有任何 AC 断言 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-261-direct-push-to-main.md:176
- 证据：技术笔记「单次上限、Edge 预算与超限分批」末条定义了「期间空间被改为需要审核或多级审批」的完整行为——merge_branch 被 state 拒绝、trunk-pending 条目改写去向、由所有者经变更请求按新阶段取得批准——但 AC#1～AC#9 无一覆盖：AC#5 的场景只有取消/分批/断网/重试/绕过界面超限，AC#6 最后的策略并发只覆盖「单次直接推送确认条发出前改档」这一种。为什么错：这是「已上传、尚未进入主干」中间态最危险的一个并发窗口（修改已上云、进入主干被永久拒绝），只有实现说明没有验收契约，交付时极易漏测或实现偏离。失败场景：成员分批推送上传到一半，管理员把空间改为需要审核，重试后若客户端未按笔记改写条目而是继续以旧幂等键重发，用户会卡在「已上传却进不了主干」且无正确指引；由于没有 AC，这类回归在 CI 里不会被发现。
- 建议：在 AC#5 或新增 AC 中补此场景的三端断言。

### [minor] 创建向导未规定在途提交守卫，双击会生成两个幂等键并建成两个同名空间 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-244-self-serve-team-space-lifecycle.md:74
- 证据：`operationId` 在「每次点创建时生成（crypto.randomUUID()），重试时复用」（第 108 行），幂等只按（创建者、幂等键）去重；AC#2 的并发场景只有「两个标签页同时各点一次」且前置为已创建 4 个，第二次被拒的原因是上限而不是重复提交。为什么错：单标签页内双击创建会铸出两个不同的 operationId，事务级咨询锁只串行化、不合并两次提交，配额未满时（如 0～3 个空间）两次都会成功。失败场景：用户在向导里连点两次「创建」（或表单回车抖动），得到两个同名空间、已创建数加 2，第二个空间的产生完全静默（两个成功回执都显示「创建成功」）；故事对「创建中」期间提交按钮是否停用、向导是否防重入没有任何规定，交付时无 AC 可验证。置信度中等：若实现方按惯例在提交后停用按钮则该问题不出现，但故事文本未写这条约束，验收也测不到。
- 建议：在 244 补「创建中停用提交按钮（防重入）」的约束，并加进 AC#2 的负例。

### [minor] 230 dependsOn 缺 ADMIN-US-238，与同批 249 的声明不一致 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-230-explicit-pull-visible.md:10
- 证据：230 的 AC#2（「查看本次更新」用「ADMIN-US-238 给的两种方式之一」的筛选）、AC#4（常驻提示与分叉说明挂到「ADMIN-US-238 留出的上下文区」）、AC#7（未保存输入拦截「调用 ADMIN-US-238 的实体页登记的定位函数」）都直接断言 238 交付的界面与函数，但 frontmatter dependsOn 只列 [206, 219, 226, 227, 249, 250]。同批（阶段 1）的 249 同样消费 238 的实体页与上下文区，却把 238 列进 dependsOn。两条故事对同一类直接依赖的声明不对称：依赖门禁或排期工具会漏掉 230→238 这条边；若 238 因故改期，230 的三条 AC 无前置标记可查。置信度高。
- 建议：dependsOn 补 238。

### [minor] 查看改动复用无上限的 admin_commit_path()，违背分块内既定的有界读取纪律 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-254-team-branches-transfer.md:98
- 证据：254 技术笔记「查看改动」写明「沿分支起点到云端分支头取版本链（admin_commit_path()）与各版本的改动」。已核实 admin_commit_path()（supabase/migrations/202611180002_exchange_commits.sql:98-116）是递归 CTE、沿第一父链走完全程、无 LIMIT/上限；230 的技术笔记（line 101）自己把「没有上限、不带元数据」列为其不合用的原因。254 为一条长期推送的分支（数百上千个版本）做查看改动时，单次响应随版本链线性无界增长，与 217 AC#6 的有界读取预算、218 的有界命令成本、230 新读取函数「最近至多 100 个版本」、259 分页读取「读的行数只与页大小有关」的口径相悖。254 未对该链做任何上限、分批或分页说明。置信度中高：事实链已核实，属新故事引入的设计缺口而非既有缺陷。
- 建议：254 为该链加上限/分批/分页说明（如复用 230 的有界读取函数，或按页取版本链）。

### [minor] AC#8 未覆盖「根需求改写清单」中 US-527 注记与 schema 版本改正两项 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-226-tech-validation-platform-gap-stories.md:68
- 证据：技术笔记「根需求改写清单」（line 162-170）共五项：三个 epic 的改写、根 US-527 的验收证据位置注记、根 US-314/release-plan 的 schema 版本改正登记。In Scope（line 37）与 AC#8 的预期结果只断言三个 epic「按改写清单逐条改完」与缺口立项，后两项没有任何 AC 覆盖。已核实 packages/rxdb/src/system/migration.ts:61 的 RXDB_SYSTEM_SCHEMA_VERSION = 9，即根文档写 8（7→8）与代码不一致是真实存在的已知缺陷，而其补救动作「立项时登记给平台负责人改正」与 US-527 的注记都不在 AC 断言里：故事以「全部 AC 通过」标 Done 时这两项可以被跳过，门禁对它们无约束。置信度中：可被解释为 AC#8 立项步骤的隐含内容，但 AC 文本未列举，属门禁盲区。
- 建议：AC#8 明确列举后两项（US-527 注记、schema 版本改正登记）为验收内容。

### [minor] 239 的 dependsOn 缺 ADMIN-US-237（载入状态记录与触发都由 237 交付） — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-239-first-load-offline-import-local.md:10
- 证据：按 ADMIN-US-001 技术笔记「dependsOn 只表示应用内硬依赖」，239 与 237 是硬依赖：239 技术笔记 102 行写「载入状态记在 ADMIN-US-237 的空间级本机记录里…沿用同一个宿主与 space-unavailable 的位置」，104 行写「阶段 1 由 ADMIN-US-237 把首次载入放进独占段」，进度页 139 行也复用 237 的宿主。237 交付首次载入的触发、空间级记录结构与独占段接线，239 只是在其上加进度与续传。但 dependsOn 为 [204,229,230,238,249,250]，References 把 237 归为「相关」而非「前置」。失败场景：按 dependsOn 图排期时 239 可能先于 237 开工，实现时发现空间级记录与载入触发均不存在。
- 建议：dependsOn 补 237。

### [minor] 234 的 dependsOn 缺 227/229/249/250 四条阶段 1 硬依赖 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-234-device-only-content-protection.md:10
- 证据：234 的实现直接建立在四条阶段 1 交付物上：实现文件 118 行修改 sync-workbench.ts（「ADMIN-US-227 新增」），119 行修改 space-lock.ts（「ADMIN-US-250 新增」）并依赖 250 的独占段与 release/leave；101 行删除 229 的导出件库（「ADMIN-US-229 超限分批时的导出件库…派生函数由 client/push-split.ts 导出」）；92 行依赖 249 的「每条分支一个键」的本机记录结构。dependsOn 只有 [223,231,232,237]，References 虽把这些列为「前序阶段」，但门禁 check-requirements.mjs 只校验 dependsOn 目标存在与无环，不校验完备性，缺链不会被机器发现。与 231/232/237 同类、同阶段的前置被列入 dependsOn 而 227/229/249/250 没有，取舍不一致。
- 建议：dependsOn 补 227/229/249/250。

### [minor] 255 的 dependsOn 缺 ADMIN-US-226（V5 补充观测决定 AC#2 一项的交付形态） — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-255-readable-diff-conflict-resolution.md:10
- 证据：255 技术笔记 91 行写「formatEntityFieldValue 的主入口能否在协作包的单测环境加载，由 ADMIN-US-226 随 V5 的补充观测确认…能，就把它加为依赖直接复用；加载不了时立缺口 20…期间…带格式的数字与日期时间先按原值显示，AC#2 的这一项标有保留」。与 255 同类的 250（V3/V4/V7 决定 AC#7 与锁的降级形态）和 247（V8 决定是否开工）都把 226 列进 dependsOn，255 却只有 [210,211,225]。验证结论直接改变 255 的交付内容与 AC 状态，dependsOn 缺失使 226 的结论与 255 步骤一之间没有可追溯的依赖边。
- 建议：dependsOn 补 226。

### [minor] 221 AC#4「换实体不改协作代码」标 ✅ 但无换实体的应用级 e2e，存在假绿风险 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-221-task-drafts-on-working-tree.md:68
- 证据：AC#4 是本故事的核心价值主张（「应用改用另一套业务实体…不修改协作包代码即可工作」），标 ✅，但验收证据自己承认「三个演示应用都用资产实体，没有换实体的应用级 e2e」。现有证据都在 spec/集成层：domain-free.spec.ts 断言协作包源码不含资产实体名（只能证明协作包无硬编码）、team-tasks.spec.ts 用 project/milestone 走通流程、team-editor.spec 断言清单来自元数据。失败场景：三端演示应用的外壳（setup_rxdb.ts、路由、统计卡等）若仍对 assets 有硬编码假设，这些测试全部不会失败——换实体后应用级路径实际不可用而 AC#4 显示 ✅。三端应用级换实体 e2e 缺失，与三框架对称铁律的验收强度也不相称。
- 建议：补一条三端应用级「换实体」e2e，或把 AC#4 的 ✅ 降级为「spec 层已验证、应用层待补」。

### [minor] 239 导入混入已有未推送修改的路径只有预览提示、无 AC 断言 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-239-first-load-offline-import-local.md:132
- 证据：技术笔记 132 行写明该行为：「平台的存版本作用于整棵工作树：当前分支已有未推送修改时，第一批会把它们一并存进版本。预览在超限时写明这一点」——用户的既有修改会被静默并进标为「从本机数据导入」的批次版本。但 AC#6 的前置条件刻意限定「当前分支没有未推送的修改」，预期也断言「各批版本里只有导入的记录」，只在干净分支上验证；混入场景的「预览写明这一点」没有任何 AC 或单测断言它真的出现。失败场景：用户在已保存未推送的修改之上做超限导入，自身修改被打包进导入批次版本而预览提示缺失（回归改动移除提示也不会被任何用例抓住），用户无法区分哪些是导入、哪些是自己的修改，且该部分不能用「放弃修改」单独撤回（133 行）。置信度中等：AC 空缺是客观事实，是否补断言属产品取舍。
- 建议：补一条「带未推送修改导入时预览写明混入提示」的 AC 或单测。

### [minor] 实现文件节写「尚未实施」，与 status: Done 及切片 C/D/E 的完整实施证据自相矛盾，章节未随收敛更新 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-218-delta-commits-bounded-cost.md:91
- 证据：故事 status 为 Done，验收证据（第 55-78 行）详细记录了切片 C/D/E 的实现与验收——commit.spec、engine.spec、schema-flow.spec.ts、benchmark 脚本、581 例单测与 79 例集成全部落地；但「## 实现文件」节仍写「尚未实施。预计涉及 rxdb-admin-template/supabase/migrations/……」。为什么错：这是收敛实施计划阶段 0 时期的占位文字，故事 Done 后未改写。具体失败场景：后续故事（248 引用 218 AC#1 的预算与基准脚本名、256 引用其锁顺序）与文档核对脚本按「实现文件」节定位代码时会拿到过时的入口清单（如「src/client/controller.ts」而非实际落地的切片文件），且读者无法从文档判断 218 到底改过哪些文件；与同 chunk 里其他 Done 故事（204/205/210/213/224 均列出具体实现文件与证据）格式也不一致。
- 建议：把实现文件节更新为切片 C/D/E 的实际文件清单。

### [minor] dependsOn 缺 ADMIN-US-242：256 直接登记进 242 的 space-features.ts 与命令矩阵，而同样登记进该表的 260 却列了 242 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-256-update-branch-local-or-unreviewed.md:10
- 证据：256 的 dependsOn 为 [226, 230, 232, 235, 255]，而技术笔记（第 118 行）与实现文件（第 144-145 行）写明「ADMIN-US-242 的 space-features.ts 登记『更新分支』……接替登记同时加进 server/space-features.contract.spec.ts 的命令矩阵」——即 256 修改 242 交付的文件并扩充 242 的契约矩阵（AC#7 的负例夹具依赖该矩阵）。为什么错：这是硬性的同一产物依赖，不是仅靠阶段先后（242 阶段 3、256 阶段 4）就能保证的——若 242 因故延后或裁剪，256 步骤一的契约矩阵登记无处落地。对照组：260（阶段 5）同样向 space-features.ts 登记「新建工作树」，其 dependsOn 明确列出 242（第 10 行）；248 也把 242 的表纳入规划。具体失败场景：按 dependsOn 生成交付顺序图或做裁剪分析时，256 会被排在 242 之前或与之并行，落地时在还不存在的 space-features.ts 上登记，或契约测试引用 242 的矩阵夹具失败。
- 建议：dependsOn 补 242。

### [minor] dependsOn 缺 ADMIN-US-233（直接声明缺失，且与同写 233 通知列/类别的 243/244/245 三故事不一致）：248 的用量通知写入 233 迁移交付的 kind/details 列与可空 pr_id、并扩充 233 的通知类别清单，233 却不在依赖清单。注意 233 已在 248 的传递闭包内（244 与 243 均直接依赖 233），依赖链并未断裂、排图也不会把 248 置于 233 之前；实际影响限于直接依赖未声明、裁剪分析需走 243/244 才能追到 233 的可追溯性瑕疵 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-248-space-scale-quota-retention.md:10
- 证据：248 的 dependsOn 为 [217, 218, 226, 229, 230, 232, 239, 243, 244]，未含 233；而范围边界与技术笔记明确写着「通知表的类别与详情列、可空的变更请求列：[ADMIN-US-233] 的迁移（阶段 3）已引入，本故事只加一个类别，不改表结构」（第 67、135 行），并在 server/pg-workspace.ts 的 publish() 里写 kind 为 quota-near-limit 的通知行。为什么错：写入通知的 kind/details 列是 233 迁移交付的表结构，248 的通知代码与迁移依赖它；这与本 chunk 第一轮发现的同类问题（E-19：251 缺 250/229；G-24：233 缺 226）同型。具体失败场景：233 因故裁剪或推迟时，248 的用量通知写入直接列不存在错误；依赖图/裁剪分析按 dependsOn 计算会把 248 排在 233 之前。注意 248 的依赖清单里有 244，而 233 步骤二写明其迁移「排在 243、244、245 写各自通知之前合入」，说明按文档 244 本身传递依赖 233 的迁移——dependsOn 缺 233 使这条迁移依赖链在 248 处断裂。
- 建议：dependsOn 补 233，与同类（E-19/G-24）一并处理。

### [minor] dependsOn 缺 259 属实（与同批 262 的 dependsOn、以及 264 自身对 243/263 的处理不一致，audit-text.ts 是 259 交付、264 修改的文件）；但 259 是 Medium/阶段 5，不在计划可裁剪项，「被裁剪」风险弱，实际风险是 259 顺延或按 dependsOn 排期 264 先于 259 交付 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-264-keep-approvals-on-clean-advance.md:10
- 证据：264 的 dependsOn 为 [209, 212, 216, 243, 254, 262, 263]；而第 110 行写明「交付时在它的事件文案登记表（client/audit-text.ts，由 ADMIN-US-259 新增）里扩展两项」，实现文件第 141 行再次列出「client/audit-text.ts（由 ADMIN-US-259 新增）—— policy 带出开关的前后值，merge 写明沿用关系」。为什么错：audit-text.ts 是 259（阶段 5）交付的产物，264（阶段 6）直接修改它并称「259 的完备性测试不受影响」——这是一处显式的同一文件依赖，dependsOn 却没有 259；且 264 的审计呈现依赖 259 的事件文案机制。具体失败场景：259 被裁剪或顺延（它本身是 Low/可裁剪类目的相邻故事），264 交付时 audit-text.ts 不存在，实现文件里的「扩展两项」无从落地；按 dependsOn 做阶段 6 排期时 264 可能被排到 259 之前。
- 建议：dependsOn 补 259。

### [minor] 条目消失时用服务端 read_notice 把扣除的通知标为已读，账号级已读状态会静默清掉另一台「无条目」设备的未读通知，跨设备语义未定义也无用例 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-233-permission-change-feedback.md:106
- 证据：技术笔记「同一事件只进一个入口」规定——某台设备上 permission 条目存在期间，内核把该空间「变更后没有编辑权」的未读角色变更通知从本设备的列表与未读数中扣除；条目消失时用现有的 read_notice 命令把它们标为已读。通知是账号级服务端行（233 自己写明「通知是账号级事实」），read_notice 改变的是服务端的已读状态。为什么错：条目的存在条件是「本设备无 edit 且本机有未推送修改」，是设备级派生状态。考虑两台设备：设备 B 有未推送修改（有条目，降权通知被扣除），设备 A 没有未推送修改（无条目，降权通知正常显示且未读）。B 恢复编辑权或放弃修改后条目消失，B 调用 read_notice 把该通知在服务端标为已读——A 上这条用户从未点开过的通知随之从未读列表消失，且 A 端没有任何代码路径处理这一事件。AC#7 的多标签页用例是同一浏览器同一账号（两个标签页都有条目，扣除与消失同源），不覆盖「一台设备有条目、另一台没有」的跨设备组合。具体失败场景：管理员把成员降为只读，该成员在办公室设备（有未推送修改）上恢复编辑权，家里的设备（无修改）上那条降权通知的未读角标静默消失，用户失去「我被降过权」的提醒；若 A 端正好在离线期间，其本地未读数与服务端状态还会进一步漂移。文档未说明这是有意行为（如按 235 的扣除机制只做展示层过滤、不写服务端），也未在 AC 中给出跨设备断言。
- 建议：明确该语义（如仅做展示层过滤、不写服务端已读），或补「一台设备有条目、另一台没有」的跨设备 AC 断言。

## Nit

- [nit] 219 AC#4 引用的「计划规定的时限」在计划里没有定义 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-219-supabase-native-read-realtime.md:43：AC#4 预期写「被撤成员在计划规定的时限内从他人在线列表消失」，grep 计划与 collaboration-contract.md 的「下一版规则」均无任何撤权后在线状态消失的时限定义；实际证据走即时路径（同一事务发 revoked 事件即时移除），即时移除满足任何时限、AC 标 ✅ 无碍，但「计划规定的时限」是无定义的悬空引用（可能指 215 证据里的 Realtime 空闲超时约 59 秒，计划文本未写明）。建议：在计划中补定义或把 AC#4 改为具体时限。

## REFUTED 抽样（本批 REFUTED 共 8 条，全部列出）

- rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-246-entity-space-declaration-schema-rollout.md:10 — 评审 D-22 部分修复（仍缺 259） — 反驳：dependsOn 已按 D-22 建议补齐 242/244/239/250；259 按 D-22 原文「写进 References 并在 259 侧留一行说明」处理且已落实（246 第 201 行列 259 为「相关」，259 第 43/100 行有留行说明），D-22 已完整修复。
- rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-246-entity-space-declaration-schema-rollout.md:82 — 评审 D-09 部分修复（244 仍写「随 226 V1 的补充观测」） — 反驳：两项待验证已由 226 第 46 行划归 246 自验；244 第 126 行指向 226 已登记的补充观测（233 第 62 行同一锚点且写明后果规则），AC#8 要求补充观测各有结果，两可已消除。
- rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-245-role-based-invite-landing-card.md:25 — 现状段用旧权限名「编辑与提交」与六项权限名不一致 — 反驳：该段属「现状」段，现行代码 admin-view.ts permissionLabels 正是 `edit: '编辑与提交'`，逐字吻合；六项权限名是 228 交付后的目标态，术语迁移已知情并已处理（第 104/158 行）。
- rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-228-terminology-switch-e2e-migration.md:25 — 现状盘点数字与实现不符（563 条实为 192 条等） — 反驳：实测 messages.ts 的 collaborationEnglish 共 563 键、九项关键词计数逐一吻合；发现方统计法只数带引号的键行（192 行），漏掉 371 个不带引号的中文键；e2e 第 20 个 "test(" 是正则方法调用而非用例，故事「19 条」属实。
- requirements/stories/adapter/US-209-miniprogram-adapter.md:127 — Done 故事清单的 examples/README.md 在仓库历史中从未存在 — 反驳：git log --all 证伪：0675e835 创建、f26266c7 随 examples/ 目录删除，历史内容与 US-209 描述逐字对应，是真实存在过、后被删除的文件。
- rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-243-space-settings-protection-stages.md:10 — 243 的 dependsOn 缺 ADMIN-US-232 — 反驳：232 在传递闭包内（243→233→232），门禁 checkStoryDependencies 逐层要求直接依赖 Done，失败场景不可能发生；评审惯例（B-32）接受传递满足。
- rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-265-review-inbox-notifications-presence-in-shell.md:10 — 265 的 dependsOn 缺 227 与 242 — 反驳：227 经 265→231→229→227、242 经 265→233→242 均在传递闭包内，门禁保证 227/242 先于 265 关闭；B-32 明言「可经传递满足」，D-08 同款修复也只补直接边，本仓惯例只要求传递闭包可达。
- rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-268-backup-restore-cloud-reconcile.md:71 — AC#8 三端复验载体未定义 — 反驳：angular-e2e 与 vue-e2e 的 e2e.config.ts 均以 nxE2EPreset('.', { testDir: '../react-e2e/src' }) 指向同一用例目录，四个 spec 由三个应用 e2e 项目各跑一遍，三端执行载体已由共享目录机制定义（267 第 139～140 行、225 第 115 行佐证）。

（其余 REFUTED 0 条，仅计数。）
