# 新评审 vs 旧评审（requirements-design-review-2026-11-30）差异清单

- 生成日期：2026-12-01；本文件只收录**两份评审不重复的内容**，重复部分只给映射，不再重复全文。
- 新评审（admin-template-deep-review-2026-12-01.md，268 条 CONFIRMED）对照旧评审（357 条，基线 6faa1dcb，仅覆盖需求设计文档）。

## 一、代码侧（187 条，旧评审不覆盖代码，全部为新增）

旧评审的范围是需求设计文档（对代码只做「断言核实」），没有代码审计；因此新评审的全部代码发现都是旧评审没有的。以下为紧凑清单（file:line + 严重度 + 摘要），全文证据与修复建议见 [admin-template-deep-review-2026-12-01.md](admin-template-deep-review-2026-12-01.md) 对应章节。


### minor

- apps/dev-rxdb-supabase/src/app/supabase-session.ts:121 — signInDemoAccount 把 onSignedUp（加入默认租户）推迟到会话层确认之后：确认失败（unreachable/superseded/rejected）则默认租户加入被跳过，重试登录不会再触发；仅模拟服务端面板可手动补加
- packages/rxdb-adapter-sqlite-wasm/src/database-name.ts:25 — 库名长度守卫只覆盖 idb VFS，idb-memory 与 idb 共用同一 IndexedDB 存储布局却放行
- packages/rxdb-adapter-supabase/src/RxDBAdapterSupabase.ts:1432 — 实体属性支持性校验不遵守 supabaseSyncedEntities 口径：身份专用实例带 binary 的 None 实体连不上
- packages/rxdb-adapter-supabase/src/session/supabase-session.ts:247 — reconnect() 遇 user 为 null 直接返回：signIn 成功后确认失败的状态无自愈路径
- packages/rxdb-adapter-supabase/src/session/supabase-session.ts:302 — dispose() 与 start() 竞态：泄漏 auth 订阅与频道，且 dispose 之后仍写共享存储
- packages/rxdb-adapter-supabase/src/session/supabase-session.ts:384 — 跨标签页退出不注销被广播标签页的 supabase-js 会话，可被 TOKEN_REFRESHED 复活
- packages/rxdb-adapter-supabase/src/session/supabase-session.ts:405 — 过期本机记录仍进入首屏快照，与离线恢复口径不一致，可按文档模式造成离线重载循环

### nit

- packages/rxdb-model/src/__tests__/entity-table/vtable/table-operations.spec.ts:130 — 定时器复位分支（table-operations.ts:136-141）无测试覆盖属实，建议补 fake timers 用例正确。仅一处措辞需收窄：VTable 在 pointerup 落于 canvas 外时确实可能连续发两条 resize_column_end（外部回调与主回调各一次，因 resizing 复位被 setTimeout(0) 推迟），故'不会有连续两条 end'不是绝对成立；但不影响结论——现有两条 end 仍未命中 clearTimeout 分支。

### minor

- packages/rxdb-plugin-working-tree/src/commit/commit-exchange-json.ts:200 — assertJsonValue 对深嵌套补丁栈溢出，裸 RangeError 逃出「CommitExchangeJsonError 唯一失败出口」契约
- packages/rxdb-plugin-working-tree/src/commit/commit-exchange-json.ts:348 — serialize 对运行时误传类型的 units 抛裸 TypeError，破坏「CommitExchangeJsonError 是唯一失败出口」的契约
- packages/rxdb-plugin-working-tree/src/commit/commit-exchange.ts:168 — 首次全量导出把整段历史的提交 id 塞进一条 IN 查询，并一次物化全部变更集行
- packages/rxdb-plugin-working-tree/src/commit/commit-exchange.ts:235 — 增量导出（afterCommitId）每次都整段历史全量遍历，同步轮询按 O(历史) 查询付费
- packages/rxdb-plugin-working-tree/src/commit/list-commits.ts:264 — 合并进入历史后 limit 提前收兵永久失效，分页退化为全图串行 BFS
- packages/rxdb-plugin-working-tree/src/commit/write-commit.ts:233 — 本地允许带单元的系统根节点，但交换契约要求系统根节点零单元——这类节点永远导不出去
- packages/rxdb-plugin-working-tree/src/working-tree/import-batch.ts:88 — 服务端批次形状闸门只有种类约束、没有量级上限，恶意上传可无限放大后续读成本
- packages/rxdb-plugin-working-tree/src/working-tree/import-command.ts:331 — 导入批次无大小上限：整批 id 一条 IN 读回，且每提交在写事务里多次串行往返
- packages/rxdb-plugin-working-tree/src/working-tree/import-command.ts:645 — 导入的系统根节点保留服务端任意 message，打破本地写路径钉死的固定文案不变量
- packages/rxdb-plugin-working-tree/src/working-tree/import-command.ts:787 — 导入的 dirty 判定只信 entryCount 冗余列，与 discard 的实际行数口径不一致
- packages/rxdb-plugin-working-tree/src/working-tree/import-precondition.ts:483 — `name in patch` 走原型链：列名撞 Object.prototype 成员时读到继承值，导致整批导入被误拒
- packages/rxdb-plugin-working-tree/src/working-tree/import-precondition.ts:505 — inversePatch 为 {} 的 update/delete 单元让前像核对退化成只查存在，防分叉网被静默绕过
- packages/rxdb-plugin-working-tree/src/working-tree/projection-actions.ts:209 — netDeltaOf 注释声称对空补丁「当场抛」，代码却静默当作零差异返回
- packages/rxdb-plugin-working-tree/src/working-tree/projection-actions.ts:209 — [escalation-check] netDeltaOf 空补丁静默吞掉维持 minor：与合法归零不可区分
- packages/rxdb-plugin-working-tree/src/working-tree/restore-command.ts:246 — restore 把整条重放路径的 ChangeSet 读两遍：预检一遍、撤销单元一遍，2N 次顺序查询

### nit

- packages/rxdb/src/entity/entity-permissions.ts:118 — assertRxDBAccessOptions 错误路径 JSON.stringify 可抛 TypeError，破坏「一律抛 RxDBError」契约

### minor

- packages/rxdb/src/rxdb.interface.ts:96 — RxDBOptions 的顶层 TSDoc 被新插入的 RxDBAccessOptions 截断，注释错挂到新接口上

### nit

- packages/rxdb/src/trusted-write/trusted-write-intent.ts:27 — 登记表注释的计数与实表不符：mergeChanges 是 13 行不是 11 行、点名文件是 15 个不是 13 个

### minor

- rxdb-admin-template/apps/angular-e2e/e2e.config.ts:28 — 三端同一套 spec 的 CI 超时预算不一致，angular/vue 只有 react 的一半

### nit

- rxdb-admin-template/apps/angular/src/app/backup/backup-ops.ts:33 — 备份块收窄强转为 Uint8Array<ArrayBuffer>，SAB 支撑的块会让 new Blob 抛 TypeError
- rxdb-admin-template/apps/angular/src/app/entities/asset-entities.ts:43 — status 字段的 schema 默认值硬编码中文「在用」，英文界面新建记录显示未翻译中文

### minor

- rxdb-admin-template/apps/angular/src/app/pages/dashboard-activity-query.ts:45 — 跨命名空间事务被 SQL 拆散/丢弃，与自身 JS 参照实现不一致且无测试覆盖
- rxdb-admin-template/apps/angular/src/app/pages/dashboard-activity-source.ts:92 — 外层 catchError 让活动流在一次性错误后永久终止，仪表盘最近活动区不再恢复
- rxdb-admin-template/apps/angular/src/app/pages/search-page.ts:103 — 连接失败原因不是 Error 实例时被丢弃，与注释承诺及 dashboard 页处理不一致
- rxdb-admin-template/apps/angular/src/app/rxdb/setup_rxdb.ts:90 — 只有 Angular 显式钉死 sqlite-wasm 的 wasmUrl，Vue/React 依赖适配器默认解析
- rxdb-admin-template/apps/react-e2e/auth/e2e-auth-server.mjs:119 — 模拟认证服务无错误兜底，畸形请求直接崩掉整个 e2e 服务器进程
- rxdb-admin-template/apps/react-e2e/project.json:8 — react-e2e 没有显式 lint 目标，零警告门禁三端不对称
- rxdb-admin-template/apps/react-e2e/src/e2e-utils.ts:94 — expectActionIcon 的 expect.poll 回调会抛错，撞上画布重建即判挂不重试
- rxdb-admin-template/apps/react-e2e/src/i18n.spec.ts:202 — 英文界面断言中文默认值「在用」，钉死了未本地化的默认数据
- rxdb-admin-template/apps/react/src/app/pages/backup-page.tsx:44 — React 把备份/恢复状态机内联在页面里，Angular/Vue 共用 BackupController，逻辑三处维护
- rxdb-admin-template/apps/react/src/app/pages/dashboard-activity-query.ts:45 — 跨命名空间事务的活动计数被 member.namespace = first.namespace 静默截断
- rxdb-admin-template/apps/react/src/app/router.tsx:61 — React 端 search 路由 loader 与实体壳重定向分支无单测，Angular/Vue 有 10 条对等覆盖

### major

- rxdb-admin-template/apps/react/src/app/shell/record-search.ts:39 — 修正触发条件：单空格 ' ' 被面板控制器 setQuery 的 query.trim()（packages/rxdb-admin/src/palette/controller.ts:230）过滤，不会到达 search()；但 trim 不掉的不可编译查询（'-'、'。'、'!'、零宽空格 U+200B 等，长度>=1 通过 minQueryLength 门）进入后，search() 的 firstValueFrom 因状态机 idle 短路无发射而永不结算，面板 loading 永久挂起直到下一次输入/关闭触发 abort，期间句柄与数据变更订阅泄漏。建议的修复改为：setQuery 前用与 isSearchableQuery 相同的编译判定（不可编译直接返回 []），或把 setQuery 后的 idle 状态快照视为可达终态，并确保 finally 始终销毁句柄。

### nit

- rxdb-admin-template/apps/vue/src/app/entities/asset-entities.ts:43 — Asset.status 的默认值是中文『在用』，作为数据写入英文界面的记录

### minor

- rxdb-admin-template/apps/vue/src/app/shell/record-search.ts:41 — 查询进行中（state=loading）被中止时，handle.destroy() 完成 state$ 而不发终态，firstValueFrom 以 RxJS EmptyError 拒绝，任何不吞掉 abort 的调用方都会看到虚假『搜索失败』；注：本模块 TSDoc 承诺的空结果仅限『等待连接期间』被中止（已兑现），在途中止属未覆盖的健壮性缺口而非书面契约违反。
- rxdb-admin-template/deploy/local/collector/index.ts:24 — GET /events 全量解析，单行损坏即整体 500；errors.jsonl 无轮转无上限

### nit

- rxdb-admin-template/deploy/local/kong.template.yml:5 — 注释里生成配置的路径 .state/kong.yml 与实际 .state/private/kong.yml 不符

### minor

- rxdb-admin-template/deploy/local/kong.template.yml:95 — Realtime WebSocket 经 Kong 走 60s 默认读超时，后台标签页心跳节流会断连
- rxdb-admin-template/deploy/scripts/e2e-deployed.mjs:84 — OTP 有效期调短在 try 之前，改成功后等健康超时则永不恢复
- rxdb-admin-template/deploy/scripts/failure-drill.mjs:18 — --steps 参数不校验，缺值直接崩溃、非法值比对陈旧发布记录
- rxdb-admin-template/deploy/scripts/rollback-local.mjs:29 — --to 给了但缺值时静默回滚到上一版，未执行用户指定的目标

### nit

- rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts:191 — 邀请令牌的 TSDoc 挂在了 fillSettled 上，与所注释的函数不符
- rxdb-admin-template/packages/collaboration/e2e/collaboration.spec.ts:62 — api/rest/rpc 无条件 response.json()，非 JSON 响应让失败退化为无法定位的错误

### minor

- rxdb-admin-template/packages/collaboration/public/collaboration-sw.js:1 — Service Worker 缓存永不淘汰，且失败路径会把成功的网络响应变成错误；addAll 对任一过期 URL 即整体 reject 并回 ok:false（规范未保证原子回滚，部分条目可能已写入，但 shell 是否写入不保证，离线导航能力仍静默退化）
- rxdb-admin-template/packages/collaboration/public/collaboration-sw.js:30 — SW message 处理器对 urls 里的字符串做 new URL() 无保护，解析失败的串会抛出未捕获异常

### nit

- rxdb-admin-template/packages/collaboration/scripts/deno-identity.mjs:39 — Deno.test 注册不带超时，挂起的用例会让 deno test 永久挂起；test-deno 是本地 nx 目标（仅 project.json 与 README 引用，未接入任何 CI workflow），受影响的是本地/README 验证流程而非 CI 门禁
- rxdb-admin-template/packages/collaboration/scripts/deployed-fixtures.mjs:81 — 夹具 server.listen 无 'error' 监听，端口被占时以裸未捕获异常崩溃

### minor

- rxdb-admin-template/packages/collaboration/scripts/edge-resource-benchmark.mjs:345 — startDatabase 中途失败时，已起动的 DB 容器与 docker 网络泄漏且无清理
- rxdb-admin-template/packages/collaboration/scripts/workspace-growth-benchmark.mjs:245 — pg.Pool 未挂 'error' 监听，空闲连接断开会以未捕获异常崩掉整个基准进程
- rxdb-admin-template/packages/collaboration/scripts/workspace-growth-benchmark.mjs:253 — 数据库就绪重试 90 次后静默放弃，不抛错，失败信号出现在无关位置
- rxdb-admin-template/packages/collaboration/src/approval.ts:19 — activeBlockers 对被移除/失权成员的要求修改不失效，与批准的代次校验不对称，小团队可能永久卡死合并
- rxdb-admin-template/packages/collaboration/src/auth.ts:14 — redirectTarget 开放重定向守卫零测试覆盖
- rxdb-admin-template/packages/collaboration/src/checks.ts:145 — 唯一性比较用落库原始形态，布尔/日期取值经解码后校验，两种等价形态绕过唯一检查

### major

- rxdb-admin-template/packages/collaboration/src/checks.ts:176 — [escalation] 唯一键按落库原始形态比较：0/1 与 true/false、同日不同日期文本双双通过唯一检查，键索引同口径致重复永久漏检

### minor

- rxdb-admin-template/packages/collaboration/src/client/account-menu.ts:108 — Esc 收起只挂在 host 上：焦点 Tab 出菜单或重绘重建后键盘无法关闭菜单

### major

- rxdb-admin-template/packages/collaboration/src/client/admin-view.ts:174 — [escalation] 邀请 expiresAt 用客户端时钟且零余量：客户端时钟稍快于服务端 1 秒即每次创建/重发邀请都被拒，错误词条还具误导性

### minor

- rxdb-admin-template/packages/collaboration/src/client/admin-view.ts:174 — 邀请 expiresAt 用客户端时钟 now+7天，无任何余量；客户端时钟稍快于服务端即全部邀请被拒
- rxdb-admin-template/packages/collaboration/src/client/admin-view.ts:334 — 审批策略草稿以 policy.version 为键：他人并发保存策略时重绘重置草稿，未保存的阶段编辑被静默丢弃
- rxdb-admin-template/packages/collaboration/src/client/admin-view.ts:389 — 审批阶段表单不预校验服务端必拒的输入：minimum 清空得 0（可输 2.5），无 review 权限成员仍可勾选，错误只能在保存后以服务端词条出现
- rxdb-admin-template/packages/collaboration/src/client/api.ts:63 — 网络层失败（fetch reject）完全绕过重试循环，与类 TSDoc 的「命令入口暂时不可用自动重发」契约不符

### major

- rxdb-admin-template/packages/collaboration/src/client/api.ts:76 — [escalation] fetch 无超时/无 AbortSignal：一条挂起请求冻结整个变更命令队列，需刷新页面才能恢复

### minor

- rxdb-admin-template/packages/collaboration/src/client/api.ts:76 — fetch 没有 AbortSignal/客户端超时：请求挂起时永不失败、永不重试，busy 状态永久卡住
- rxdb-admin-template/packages/collaboration/src/client/api.ts:89 — JSON 内容类型但响应体损坏时，response.json() 抛原生 SyntaxError 逃逸 CollaborationError 分类
- rxdb-admin-template/packages/collaboration/src/client/audit-timeline.ts:31 — auditEvents() 每次同步读取都无条件重建时间线数组（新引用 + O(n) 扫描）
- rxdb-admin-template/packages/collaboration/src/client/collaboration-sw.spec.ts:111 — SW 非 2xx 响应分支（不缓存但照常返回）没有任何测试覆盖

### nit

- rxdb-admin-template/packages/collaboration/src/client/commit-history.ts:53 — 头变化后，旧头的第一页在途请求仍会把过期条目写回 entries 并触发一次多余重绘

### minor

- rxdb-admin-template/packages/collaboration/src/client/content-cache.ts:38 — loaded 触发的重绘里 invalidate 无法重发请求，形成事件频率级的重读风暴
- rxdb-admin-template/packages/collaboration/src/client/controller.spec.ts:1766 — 「Supabase 查询暂不可用」用例跑满 3.5s 真实退避，贴近默认 5s 超时，慢主机上有超时风险
- rxdb-admin-template/packages/collaboration/src/client/controller.ts:1166 — 邀请令牌明文随待确认请求记录写入 sessionStorage，最长可滞留到用户确认或放弃
- rxdb-admin-template/packages/collaboration/src/client/controller.ts:1308 — upload() 使用回执值缺少 executeCommand 同款的 'value' in receipt 守卫，空回执会抛出裸 TypeError
- rxdb-admin-template/packages/collaboration/src/client/controller.ts:362 — loadEarlierPrs/Tasks/Notices 三个窗口放大方法在 controller 层完全没有测试覆盖
- rxdb-admin-template/packages/collaboration/src/client/controller.ts:517 — sync() 在 syncing 期间静默空转，并发调用被无声丢弃。修正：不存在自动同步，在途同步是用户先点的「同步」按钮（reconnect 只 refresh 不同步）；且同步开始时不触发重绘（518 行置 syncing 后无 changed()），「确认同步过期提交」按钮在整段在途同步期间可保持可点（不只是双击窗口），点击后 sync(true) 秒回，随后在途同步按 controller.ts:1337 的 demand(remote===upload.head,'expired') 失败，用户刚做的确认被丢弃、需再确认一次。
- rxdb-admin-template/packages/collaboration/src/client/controller.ts:740 — threadEvents() 是唯一没有团队页守卫的内容读取入口，离线模式会发出注定失败的请求
- rxdb-admin-template/packages/collaboration/src/client/controller.ts:75 — restoreRejections 用 Record<string, string> 声明，平台新增 reason 时 TS 不报错且消息变 undefined
- rxdb-admin-template/packages/collaboration/src/client/controller.ts:962 — applySignals 用信号修订号覆盖团队页读取自身的修订号，读到内容与 revision 不一致可让旧内容冒充最新
- rxdb-admin-template/packages/collaboration/src/client/controller.ts:984 — revokedUsers 只增不清：被移出后重新加入的成员在线状态整个会话内都被隐藏
- rxdb-admin-template/packages/collaboration/src/client/diff-table.ts:108 — changeTable 裸下标读 records：Object.prototype 成员名（toString 等）绕过 ?? 兜底，titleOf 对函数对象读 .fields 崩溃
- rxdb-admin-template/packages/collaboration/src/client/elements.ts:492 — 挂在 document.body 的 modal 在面板卸载时不会被移除
- rxdb-admin-template/packages/collaboration/src/client/form-drafts.ts:59 — restore() 对 sessionStorage 值裸 JSON.parse：坏值持久化后每次 renderPage 都在末尾 restore() 处抛 SyntaxError（DOM 主体已更新但草稿/焦点恢复中断、异常外传），存储禁用时 remember() 的 setItem 同样每键抛异常；应视为无草稿继续渲染
- rxdb-admin-template/packages/collaboration/src/client/import-anonymous.spec.ts:44 — serializeValue 的非 JSON 值与非法数字拒绝分支没有测试覆盖
- rxdb-admin-template/packages/collaboration/src/client/import-anonymous.spec.ts:63 — importOrder 文档声明的成环/自引用分支没有测试覆盖
- rxdb-admin-template/packages/collaboration/src/client/import-anonymous.ts:25 — 预览导入前无上限地整表读取匿名库，超出 importLimit 的拒绝发生在全量物化之后
- rxdb-admin-template/packages/collaboration/src/client/import-anonymous.ts:66 — importLimit 只在预览弹层里检查，controller.importRecords 本身不设防
- rxdb-admin-template/packages/collaboration/src/client/import-anonymous.ts:70 — importOrder 文档称自引用实体放在最后，代码却把纯自引用实体放进第 0 轮第一批（真正排到最后的是互环实体）：'排在最前'应精确为'第 0 轮即被选中、绝不落在最后一批'。

### major

- rxdb-admin-template/packages/collaboration/src/client/login-view.ts:66 — initialize 失败后没有任何重试路径：离线首开再联网或配置端点瞬时不可达时，登录页永久显示「正在连接认证服务…」spinner、按钮禁用，只能手动刷新

### minor

- rxdb-admin-template/packages/collaboration/src/client/mount.ts:148 — switchContext 在守卫拒绝前就清掉 PR 选中态并切回工作区
- rxdb-admin-template/packages/collaboration/src/client/mount.ts:155 — acceptInvitation 与 switchContext 同为「动作成功前就清掉 PR 选中态并切回工作区」的独立调用点，属实；但解析失败场景不成立——parseInvitationLink 在复位之前执行并同步抛错，此时复位不会执行、视图与选中态保留。真正触发的是 await 后的拒绝路径：assertSaved 拒绝（有未保存输入）与服务端拒绝（令牌已消费/无效/过期）发生时面板已切回工作区、PR 选中态丢失，且错误提示无回原 PR 的引导。修复与 148 行一致：把 UI 复位挪到 await 成功之后。

### major

- rxdb-admin-template/packages/collaboration/src/client/mount.ts:209 — [escalation] mount.ts 编排逻辑（448 行）零单测，第一轮 7 条缺陷中 4 条集中在此文件，minor 低估了风险

### minor

- rxdb-admin-template/packages/collaboration/src/client/mount.ts:209 — mount.ts 的编排逻辑（448 行）没有专属单测
- rxdb-admin-template/packages/collaboration/src/client/mount.ts:214 — 输入守卫会吞掉最后一次 change 事件，面板状态停在过期画面上
- rxdb-admin-template/packages/collaboration/src/client/mount.ts:278 — formDrafts.restore 对 sessionStorage 草稿的 JSON.parse 无防护：脏数据在进入该 persistent 上下文的那一次渲染抛 SyntaxError/TypeError（persistentContext 在解析前已赋值，后续渲染跳过解析，并非每次渲染都抛）；常规后果是该次渲染跳过草稿与焦点恢复、持久草稿被清空、异常逃逸到 change 处理器或 perform 的 finally；最坏情况是初始渲染（先于 controller.initialize）就命中脏键，mountCollaboration 同步抛错、初始化不再执行、面板停在未登录静态卡片且无卸载函数。与 controller.pending() 的 try/catch 加形状校验不一致，建议同样防护。
- rxdb-admin-template/packages/collaboration/src/client/mount.ts:368 — 未登录状态下 controller.message 一律不渲染：首次使用离线、服务未配置等初始化错误被吞，signedOut 文案误导
- rxdb-admin-template/packages/collaboration/src/client/notifications-view.ts:30 — 通知指向 PR 窗口外的 PR 时，标题退化为裸 UUID，点击落入空白面板且不触发任何加载；已读通知实际仍留在通知列表（带「已读」标记），用户可切回通知页签看到裸 UUID，再在 PR 分区手动「加载更早的 PR」找回，无需凭记忆。
- rxdb-admin-template/packages/collaboration/src/client/notifications-view.ts:60 — 点击通知只选中 PR 不加载它：PR 不在已加载窗口内时用户落入「选择一个数据 PR」空态，通知已标已读
- rxdb-admin-template/packages/collaboration/src/client/notifications-view.ts:62 — 通知点击「定位到讨论线程」在 PR 详情未加载时静默失效
- rxdb-admin-template/packages/collaboration/src/client/pr-view.ts:1003 — 新评论表单与审核理由输入没有 formKey，重绘会清掉未提交内容；但打字期间的重绘被 mount.ts 的打字守卫跳过，丢失主要发生在 busy 窗口、焦点移出控件之后，或页内自触发重绘（切页签/筛选/任意按钮）时，与能恢复的回复框不对称
- rxdb-admin-template/packages/collaboration/src/client/pr-view.ts:188 — prStatus[pr.status] 对未知状态值无兜底，版本漂移时渲染崩溃；与 auditLabel 的未知值处理口径不一
- rxdb-admin-template/packages/collaboration/src/client/pr-view.ts:312 — 四处 tasks.find(...)! 非空断言（changes/previewControls/reviewControls/reviewActions）：任务查不到时渲染抛 TypeError，整页 PR 视图崩溃
- rxdb-admin-template/packages/collaboration/src/client/pr-view.ts:312 — changes()/previewControls()/reviewControls() 对 snapshot.tasks.find 用非空断言，任务缺失时整个渲染抛 TypeError
- rxdb-admin-template/packages/collaboration/src/client/pr-view.ts:642 — recordPicker 每次渲染展开目标版本的全部共享记录生成 select 选项；成员上线/离线（可见在线列表变化）会触发整块重绘、重建上万个 option（纯连接抖动已被 presenceKey 去重挡住）
- rxdb-admin-template/packages/collaboration/src/client/pr-view.ts:642 — recordPicker 每次重绘为全量记录重建 option 节点属实（:642 合并全量记录后逐条构造 option），但「titleOf 逐条解析 schema」不成立（schemaModel 记忆化、每轮仅调一次）；且 diffTable 与三方合并预览同样无条件全量构建，下拉并非唯一例外，设计反差论证偏弱
- rxdb-admin-template/packages/collaboration/src/client/session.ts:253 — readConfig 对 localStorage 缓存配置做无保护的 JSON.parse，损坏数据会让 AuthSession 构造/初始化抛出裸 SyntaxError
- rxdb-admin-template/packages/collaboration/src/client/session.ts:253 — 缓存公开配置只做 JSON.parse 不做形状校验（as AuthConfig 强转）：错误形状的缓存值导致下游 SupabaseSession 报晦涩错误，且坏值永久留存
- rxdb-admin-template/packages/collaboration/src/client/session.ts:272 — resolveConfig 仅按 navigator.onLine 分支、在线时 fetch 失败直接抛出：假在线（连着路由器但无外网、captive portal、DNS 故障）时既不回退缓存配置，也到不了平台会话层的离线恢复路径，已登录用户的未过期缓存会话不被沿用；应用经 auth-gate 的 catch 落到登录页（不是崩溃），登录页重试同样无配置可用，用户在真实联网恢复前无法使用本机数据，违背会话层文档「离线冷启动只沿用未过期的那份」的承诺。
- rxdb-admin-template/packages/collaboration/src/client/session.ts:313 — identity 事件把 online 标志算进派发键，网络每次在线/离线翻转都会触发完整的 adoptIdentity 重跑
- rxdb-admin-template/packages/collaboration/src/client/task-ledger.ts:79 — TaskLedger.list 对损坏的 localStorage 无任何防护：离线冷启动 coldRestore 与登出 lock 链路会整体报错且无自愈路径（原摘要把 team-tasks.ts:123 归属为 login，实际是 coldRestore）
- rxdb-admin-template/packages/collaboration/src/client/team-database.ts:160 — teamDatabaseName 的长度守卫按 UTF-16 码元计数，而底层限制是路径字节数：非 ASCII 前缀可绕过守卫后打开失败
- rxdb-admin-template/packages/collaboration/src/client/team-database.ts:372 — writeRecords 静默丢弃 entity 不在 order 里的记录，与 entityType「不属本应用按请求不合法拒绝」的契约矛盾
- rxdb-admin-template/packages/collaboration/src/client/team-tasks.ts:156 — 首次打开任务失败/被取消时，已建好的任务分支成为团队库里的孤儿分支，反复重试累积占用磁盘
- rxdb-admin-template/packages/collaboration/src/client/team-tasks.ts:185 — commit() 的 3 次重试语义与 uploadChunk 的 4MiB/100 条边界没有任何测试覆盖

### nit

- rxdb-admin-template/packages/collaboration/src/client/team-tasks.ts:191 — commit() 每次重试重新生成 operationId，违反平台「同一次逻辑提交的重试必须带同一个值」契约

### minor

- rxdb-admin-template/packages/collaboration/src/client/team-tasks.ts:259 — fastForward 建新分支并切换后 pull 失败：账本未更新而库已在新分支，后续 view() 报误导性 stale 且重试累积孤儿分支
- rxdb-admin-template/packages/collaboration/src/client/team-tasks.ts:502 — pull() 对 more=true 且 commits 为空的页取 page.commits[-1].commitId 抛 TypeError，且对重复页无上限保护

### nit

- rxdb-admin-template/packages/collaboration/src/client/workspace-feed.spec.ts:109 — Presence 白名单对 userId 只查字符串类型，与实现自身声明的标识规则不符

### minor

- rxdb-admin-template/packages/collaboration/src/client/workspace-feed.ts:56 — presence 的 userId 缺白名单校验（仅 typeof 检查）：可伪造任意成员的在线身份（含冒充他人或用户本人），与文档「不合规取值不进界面」不符
- rxdb-admin-template/packages/collaboration/src/client/workspace-view.spec.ts:113 — importPreview 的完整性冲突分支与取消路径没有测试

### nit

- rxdb-admin-template/packages/collaboration/src/derive.ts:158 — lineageOf 父行缺失被报成「提交图不能包含环」，根因被掩盖

### minor

- rxdb-admin-template/packages/collaboration/src/derive.ts:326 — historyPage 不校验 before 是否在分支上，离分支游标静默返回无关提交
- rxdb-admin-template/packages/collaboration/src/reader.ts:459 — all() 的 offset 分页与 admin_members 视图的 active 过滤相矛盾
- rxdb-admin-template/packages/collaboration/src/reader.ts:482 — window() 多页续读分支（limit ≥ readPageSize）无任何测试
- rxdb-admin-template/packages/collaboration/src/schema.ts:168 — 清单命名空间未按 isIdentifier 校验，与实体/字段的校验口径不一致
- rxdb-admin-template/packages/collaboration/src/server/audit-archive.integration.spec.ts:514 — 分页扫描行数金丝雀可真空假绿：没有断言任何执行计划确实被采集到
- rxdb-admin-template/packages/collaboration/src/server/auth.spec.ts:5 — Auth 确认调用无超时且畸形 JSON 走 500 而非可重试 503，测试只覆盖成功/4xx/5xx 三条路径
- rxdb-admin-template/packages/collaboration/src/server/auth.ts:22 — getUser 的 Auth 请求没有超时/AbortSignal，挂起的 GoTrue 会让 accept_invite 卡到入口级超时才结算
- rxdb-admin-template/packages/collaboration/src/server/auth.ts:28 — 全部非 ok 4xx 一律按「令牌被拒」处理，429/400 等瞬时错误被误判为会话失效
- rxdb-admin-template/packages/collaboration/src/server/auth.ts:29 — 2xx 响应体不是合法 JSON 时 response.json() 抛出的原生错误穿透 getUser 的错误契约

### nit

- rxdb-admin-template/packages/collaboration/src/server/availability.spec.ts:11 — 错误分类表只测了部分条目：6 个 socket 码、57P02/57P03、connection/conflict 的 retryAfter 均无断言

### minor

- rxdb-admin-template/packages/collaboration/src/server/bootstrap.ts:28 — argv 分发不校验未知旗标，拼写错误的任务旗标会静默落入「初始化工作区」分支

### nit

- rxdb-admin-template/packages/collaboration/src/server/bootstrap.ts:41 — Auth 不可达时 getUserById 的 error 被报成 'forbidden'，提示「初始管理员必须已验证」
- rxdb-admin-template/packages/collaboration/src/server/commits.spec.ts:236 — 非法提交链三类场景共用无匹配器的 toThrow()，断言弱

### minor

- rxdb-admin-template/packages/collaboration/src/server/contract.integration.spec.ts:425 — wrongInvitee 用例只断言状态码 ≥400，未钉死错误码，accept_invite 回归成 500 也会假绿（所在用例为「权限拒绝：缺令牌、伪造或过期令牌…」，第 373 行；「按撤权后的成员关系一律拒绝」是第 272 行另一用例的标题）。
- rxdb-admin-template/packages/collaboration/src/server/discussion.ts:57 — 每条评论命令在 FOR UPDATE 行锁下全量加载该线程全部评论，并在写回时对评论列表做全量 canonical 对比，成本随线程长度线性增长（N 条累计 N²）；锁为排他行锁，排队影响比原文「共享锁」更强

### nit

- rxdb-admin-template/packages/collaboration/src/server/edge-fixture.ts:41 — exists() 把 EACCES 等非 ENOENT 错误也当作「不存在」，误导包根定位与产物检查

### minor

- rxdb-admin-template/packages/collaboration/src/server/edge-fixture.ts:68 — healthy() 的 30 秒 deadline 只在每次 fetch 结算后才检查，fetch 无 AbortSignal；服务接受连接但不回响应时轮询越过 deadline 继续挂住（Node undici 默认 headersTimeout 约 300 秒才拒绝，实际远晚于 30 秒，测试通常先被无关超时打断）
- rxdb-admin-template/packages/collaboration/src/server/engine.ts:202 — candidate 命令的 resolutions（可达 ~4 MiB）整包进入审计事件与回执指纹
- rxdb-admin-template/packages/collaboration/src/server/engine.ts:202 — 审计排除清单漏掉 invite 的 permissions/expiresAt：邀请清单仅管理者可见，审计却对全体成员开放

### major

- rxdb-admin-template/packages/collaboration/src/server/engine.ts:204 — candidate 的 resolutions（input.ts 允许 10000 条且 value 完全无大小校验，单请求体上限 4 MiB）经 engine.ts:204 auditDetails 整包进入审计 details 并原样写入成员可读的 public.admin_audit；read-projections 预算测试只用 reply/review 造数且所测 team() 载荷本就不含审计事件，看不到此路径。任何成员展开团队页审计时间线（recentAudit 返回最近 50 条完整 details）或翻到含该事件的审计页（每页最多 100 条完整 details）都会重复下载这约 4 MiB，直到被 50 条新事件挤出窗口；连续生成候选可长期占住窗口。这直接违背 engine.ts:195-201 TSDoc『审计详情会发给所有可读成员…审计不随单次合并的改动量增长』的设计不变量。

### nit

- rxdb-admin-template/packages/collaboration/src/server/golden.spec.ts:27 — golden 用例靠 describe 级共享的 totals 跨 40 个 it.each 种子累加、由最后一个独立 it 断言覆盖率，属实：种子失败时覆盖率断言照常通过会掩盖回归。但「-t "seed 1" 单跑时覆盖率断言必然假红失败」不准确——该过滤下覆盖率用例因名字不匹配被跳过而非失败；假红仅发生在过滤词同时命中覆盖率用例时（如 -t "replayed histories"）。

### minor

- rxdb-admin-template/packages/collaboration/src/server/governance.ts:335 — 合并提交消息可超长，违反本包自己强制执行的交换记录上限
- rxdb-admin-template/packages/collaboration/src/server/governance.ts:338 — 合并提交单元数可超 maxChanges（10000）：候选变更与 touched 均无上限、mergeCommit 不经 assertUnits 校验即可入库；未来重新解析（parseCommits→assertUnits）会以本包自己的 'limit'（「单个提交最多包含 10000 项变更」）拒绝该记录，而非平台的 invalid_units 枚举。

### nit

- rxdb-admin-template/packages/collaboration/src/server/handler.spec.ts:157 — 体积上限测试的断言是纯否定式：500 内部错误同样通过，标题宣称的大提交场景从未真正执行

### minor

- rxdb-admin-template/packages/collaboration/src/server/health.spec.ts:65 — DB 健康探针超时后底层查询不取消：挂起查询无 statement_timeout 兜底，可耗尽命令连接池
- rxdb-admin-template/packages/collaboration/src/server/health.ts:108 — databaseProbe 丢弃 AbortSignal 且查询无 statement_timeout，挂起查询占用主连接池直至自行出错
- rxdb-admin-template/packages/collaboration/src/server/health.ts:86 — /health 无鉴权无频控，每次调用打数据库池 + 出站 Auth 请求，可被未授权客户端放大耗竭小连接池
- rxdb-admin-template/packages/collaboration/src/server/http.ts:20 — collaborationServer TSDoc 写「10 秒 / 60 秒」，实际 requestTimeout 是 120 秒

### nit

- rxdb-admin-template/packages/collaboration/src/server/http.ts:21 — collaborationServer 的 TSDoc 写『10 秒 / 60 秒』，实际 requestTimeout 是 120 秒，与代码和测试断言不符

### minor

- rxdb-admin-template/packages/collaboration/src/server/identity.ts:204 — JWKS fetch 无超时也无 AbortSignal，端点挂起时需验签的请求挂到 Node 入口的 requestTimeout（120 秒）或平台上限才被切断，期间 socket 与请求随重试堆积（出站 fetch 因 pending 去重只挂一个）
- rxdb-admin-template/packages/collaboration/src/server/identity.ts:208 — JWKS 刷新中 response.json()/importKey 抛错走 500，失败刷新不节流且无超时
- rxdb-admin-template/packages/collaboration/src/server/identity.ts:208 — JWKS 返回非 JSON 或含不可导入 JWK 时抛原生异常按 500 返回，违背「失败按服务暂不可用（503）处理」契约
- rxdb-admin-template/packages/collaboration/src/server/input.ts:5 — 命令文本规则不拒 U+0000，含 NUL 的请求写入时事务失败变 500。机制属实（JSON.stringify 将 NUL 转成 \u0000 转义、jsonb 解析器以 22P05 拒绝、availability.ts 不归为可重试、handler 对非 CollaborationError 回 500）。需修正一处：invite.email 不经过 auditDetails（被 auditExcluded 排除），它是在更早的 invitations insertRows 语句（同一 jsonb_to_recordset 机制）触发同样的 22P05，结局仍是 500。
- rxdb-admin-template/packages/collaboration/src/server/input.ts:5 — text/label 规则不拒孤立代理项（U+D800–U+DFFF），请求落 jsonb 时事务回滚变 500
- rxdb-admin-template/packages/collaboration/src/server/main.ts:6 — ADMIN_API_PORT 未经校验直接 Number()：空串→0→随机端口，非数字→NaN→listen 抛 RangeError 崩溃

### nit

- rxdb-admin-template/packages/collaboration/src/server/main.ts:9 — 优雅停机无强制时限，装配/监听失败绕过注释承诺的脱敏上报直接裸崩

### minor

- rxdb-admin-template/packages/collaboration/src/server/membership.ts:27 — member 命令的反自提升边界（不能授予自己没有的权限、有效成员必须有 read）零测试覆盖
- rxdb-admin-template/packages/collaboration/src/server/membership.ts:35 — 最后管理员守护把已停用成员存储的 manage 权限算进去，该成员的权限被永久卡住
- rxdb-admin-template/packages/collaboration/src/server/membership.ts:42 — member 命令改权限/停用成员时不重验 policy.stages[].reviewers，指定审核人失效后该阶段永远无法完成，全部合并被卡
- rxdb-admin-template/packages/collaboration/src/server/membership.ts:50 — policy 命令的校验块（阶段 id 重复、人数越界、after 引用后置阶段、审核人无 review 权限）零测试覆盖
- rxdb-admin-template/packages/collaboration/src/server/membership.ts:84 — invite 命令自身的校验（邮箱格式、七天上限、权限 ⊆ 邀请人、已接受邀请重发）零测试覆盖
- rxdb-admin-template/packages/collaboration/src/server/memory.testing.ts:368 — run() 的「失败时存储保持原样」契约在提交存储侧不成立：commits 在 save() 之前已写入
- rxdb-admin-template/packages/collaboration/src/server/memory.testing.ts:423 — 内存测试双的 save() 不是原子的：写回中途抛错时状态已部分变异，与 PostgreSQL 事务回滚语义不一致
- rxdb-admin-template/packages/collaboration/src/server/migrate.ts:41 — migrate.ts 是全新模块却没有专属测试，仅被重型集成 spec 间接覆盖（违反 TDD 铁律）
- rxdb-admin-template/packages/collaboration/src/server/monitor.ts:44 — redact 不覆盖「裸的」opaque 令牌（refresh token 形态），与「不含 access / refresh token」契约不符
- rxdb-admin-template/packages/collaboration/src/server/pg-read.ts:17 — pgReadSource 违反 ReadSource 错误契约：原始 pg 错误不映射为 CollaborationError
- rxdb-admin-template/packages/collaboration/src/server/pg-read.ts:31 — read() 的 finally 里 ROLLBACK 抛错会跳过 client.release()（第 32 行），连接槽位不归还且原始错误被 ROLLBACK 错误替换；与 repository.ts transaction() 的 catch-吸收+无条件 finally-release 模式不一致
- rxdb-admin-template/packages/collaboration/src/server/pg-workspace.ts:167 — governance() 对缺失的 policies 行不设防：stages 变 null 流入引擎，报 500 而非清晰内部错误
- rxdb-admin-template/packages/collaboration/src/server/pg-workspace.ts:452 — publish() 与 advanceShared() 在版本行/共享投影行缺失时静默空转，不报错也不广播
- rxdb-admin-template/packages/collaboration/src/server/read-projections.integration.spec.ts:486 — exchange 的分组分页只在 3 提交链、limit=1 上验证，多组合并链的翻页逻辑没有用例

### nit

- rxdb-admin-template/packages/collaboration/vitest.integration.config.mts:2 — 集成测试配置未设 root/cacheDir，会在包目录内创建 node_modules/.vite 残留

### minor

- rxdb-admin-template/scripts/check-requirements.mjs:290 — checkLink 对含裸 % 的链接目标 decodeURI 抛 URIError，整个门禁以未处理异常崩溃
- rxdb-admin-template/scripts/check-requirements.mjs:92 — collectDocuments 静默跳过「无名 frontmatter 且无任何索引链接」的故事文件，故事可无告警地消失
- rxdb-admin-template/scripts/check-secrets.mjs:135 — parseArgs 对 --artifact 缺值不校验，push undefined 后在 path.resolve 处抛原始 TypeError

### nit

- rxdb-admin-template/scripts/dev/api.mjs:38 — untilStopped 停机回调里 `void pool.end()` 吞掉连接池关闭错误
- rxdb-admin-template/supabase/migrations/202611170002_workspace_tables.sql:238 — 版本行注释称客户端经 Realtime 订阅变化，已被 170004 的 Broadcast 方案取代

### minor

- rxdb-admin-template/supabase/migrations/202611170004_supabase_native.sql:109 — admin_shared_records 在 p_record_ids 为 NULL（首载/每次共享头变化的全量刷新路径，controller.ts:145）时把 shared_records 全表聚合成单个 jsonb，无分页或上限；表虽非严格只增（引擎会删除被移除记录，pg-store.ts:241-244），但 C10 允许单次合并达 10000 条且无总量上限；对照的分页接口 admin_commit_exchange 在同系列迁移 202611180002 中而非同文件。
- rxdb-admin-template/supabase/migrations/202611180002_exchange_commits.sql:193 — admin_commit_exchange 每页都从头完整走一遍第一父链，批量追平的总扫描量随链长平方增长
- rxdb-admin-template/supabase/migrations/202611180002_exchange_commits.sql:233 — admin_commit_exchange 不校验 p_limit，NULL 时返回空页却声称 more=true

### nit

- rxdb-admin-template/supabase/migrations/202611180003_audit_archive.sql:32 — 迁移头声称可独立重跑，但 REVOKE 引用 admin_collaboration 角色

### minor

- scripts/audit/requirements-consistency.mjs:950 — checkAcSymbols 对「全部 AC 均为候选」的故事双重放行：In Review 全绿规则与 Done 未验规则都被绕过

### nit

- website/i18n/en/docusaurus-plugin-content-docs/current/adapters/backup.md:323 — 英文文档仍写 verifyPGliteRestored 旧的两参签名，与本次改为三参的公开契约不一致
## 二、需求侧差异（81 条新评审需求发现 vs 旧评审 357 条）

比对结果：**新增 35 条**（旧评审没有的，含 3 条旧条目升级）、**旧条目状态更新 35 条**（旧评审报过、现已修复/部分修复）、**与旧条目重复 11 条**（只列映射，全文见 12-01 报告）。

### 2.1 新增发现（旧评审没有覆盖，全文）

#### [major] 根 epic-015/017 的「Admin 协作链路不动/协作包保持现状」与 2026-11-30 已定案的产品方向相反（评审 G-03 的状态升级） — requirements/epics/epic-015-identity-scoped-sync.md:55（升级，旧条目 G-03）
- 证据：这是既有评审 G-03 的「恶化/状态变化」而非新发现：评审时（基线 6faa1dcb）D-14～D-24 的八项「先定的方向」尚属待确认，现在 rxdb-admin-template/requirements/decisions.md 第 112 行已记录「2026-11-30 产品负责人按推荐确认『先定的方向』八项，D-14～D-24 的方向由此定案」，D-14 第 116 行明确「修订或取代」根 epic-015 的「Admin 现有协作链路不动」与「改写 Admin 现有的 PR 协作链路」非目标、根 epic-017 的「先有平台、后迁 Admin 前保持现状」。但根文档原封未动：本文件第 55 行仍写「Admin 现有协作链路不动」、第 134 行非目标仍排除改写 Admin 的 PR 链路；requirements/epics/epic-017-pr-only-team-data.md 第 29～30 行仍把「C02～C06 是验收依据、平台化不放宽任何一条」与「Admin 协作包保持现状」当边界（而 C02/C03 正被 D-15/D-16/D-20 改写）。D-23 第 205 行把改写推迟到 Backlog 的 ADMIN-US-226 且需产品与平台负责人共同签字，在其交付前，平台侧读者按根文档规划会得到与已拍板方向相反的结论，有实现方向性误导风险。
- 建议：在根 epic-015/017 的相关行加修订注记指向 decisions.md D-14 定案（如「本段被 D-14 修订，见 rxdb-admin-template/requirements/decisions.md」），或按 D-14 口径直接改写边界与非目标表述，避免方向性误导。
- 比对说明：G-03 报的根 epic-015/017 与 D-14/D-23 表述相反问题升级：D-14 第 112 行已记录 2026-11-30 八项方向定案而根文档原封未动，由「待确认」升级为与已拍板方向直接相反

#### [major] 空间标识「可逆地编码团队与应用」与 D-21/C01 修订②的「服务端生成 UUID」互相矛盾 — rxdb-admin-template/requirements/plans/sync-workbench-redesign-tasks.md:127（升级，旧条目 D-13）
- 证据：信息架构（第 127 行）规定空间路径段「可逆地编码团队与应用两项，不含空间名」，但同一文档的 D-21（第 347 行）与契约 C01 修订②已定「自助创建与个人空间的空间标识由服务端函数生成 UUID，请求不带标识」。UUID 是不透明随机标识，无法可逆解码出团队与应用；ADMIN-US-237 技术笔记（stories/collaboration/ADMIN-US-237-space-switcher-routes-restore.md 第 103 行）仍按旧模型写「编码与解析在协作包里一处定义，带往返用例」，自助建空间后该纯函数 encode/decode 往返用例无法成立，客户端解析标识只能走空间目录在线查询。阶段 1 的 237 是 High 优先级路由故事，实现者会面对两种标识模型（可推导编码 vs 不透明 UUID）。既有评审 D-13 只处理了 244 的「客户端生成暴露存在性」问题，未指出第 127 行与 237 的「可逆编码」表述与 D-21/C01 的矛盾。
- 建议：将第 127 行改为「空间标识为服务端分配的不透明标识（UUID），团队与应用经空间目录解析」，并同步改 237 第 103 行与其往返用例预期（客户端解析标识改走空间目录的在线查询）。
- 比对说明：D-13 报过的「客户端可推导空间标识」问题在计划 IA 第 127 行与 237 技术笔记残留「可逆编码」表述，而 D-21/C01 修订②已按 D-13 建议定案服务端 UUID，残留文本与定案构成新矛盾（D-13 只处理了 244，未指出此二处）

#### [major] [escalation] 239 依赖的「夹具直接造版本」能力在整个需求集内无任何故事认领 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-239-first-load-offline-import-local.md:141（新增）
- 证据：第一轮记为 minor（「225 未定义该能力、dependsOn 也没有 225」），复查确认该问题比 missing dependsOn 更严重：能力无处认领。239 技术笔记声称「AC#1～AC#3 需要一个主干版本多于两页的空间：由 ADMIN-US-225 的夹具服务直接造版本，不经界面逐个合并」，但 (a) 225 的技术笔记明确写「只用现有入口，不新增服务端命令与迁移」，其夹具只经 initialize/policy/invite/accept_invite 建账号与空间，没有造版本；(b) 239 自己的实现文件清单（150～165 行）也没有新增任何造版本的夹具路由；(c) grep 计划 sync-workbench-redesign-tasks.md 与 225/226 全文，「造版本」能力没有任何故事或计划条目认领。失败场景：实现 239 步骤一（首次载入进度、续传——本故事核心 AC）时，AC#1～AC#3 的 200+ 主干版本前置条件没有已定义的方式建立，实现者要么自行发明一条未登记的夹具路径（与 225「只用现有入口」冲突），要么这些 AC 无法按文本执行。
- 建议：在两个落点择一并写入计划：在 225 夹具一节补「按需批量造主干版本」的路由说明（其 AC 已冻结，需走变更流程），或在 239 内新增造版本夹具并列入实现文件与 AC；同时 239 的 dependsOn 加 225，在计划中登记该能力的归属。
- 比对说明：旧评审 239 分节 C-18~C-24、225 分节 A-01~A-09 与 C-25 均未覆盖「225 夹具造版本能力无处认领」；本条为新评审内部 minor→major 升级

#### [major] 配额判定未定义与并发写入的串行化方式：按现有锁顺序（218 切片 D），并发上传可双双越过配额判定，硬上限被打破且无并发边界用例 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-248-space-scale-quota-retention.md:133（新增）
- 证据：规范规定「凡是写入新版本的命令都在写入之前判定」（upload/fork/接替登记在 acceptChain() 之前调用判定函数），「在事务内读版本行判定」，而版本行的 UPDATE 是「每个写事务的最后一步」。218 切片 D 锁顺序（治理行 FOR SHARE → PR 行 → 共享引用 → 任务引用 → 版本行）里，不同任务的上传在到达版本行之前没有任何互斥锁（治理行是共享锁，任务引用各锁各的），且 218 AC#4 明确要求「不同任务并发上传不再串行」。因此：若判定按字面在 acceptChain() 前普通读取版本行，同一空间两条并发上传会同时读到 99999/100000、双双通过判定，最终 100001 超过配额——违反 C10 的「整笔拒绝、总量有界」（D-21 自助建空间后总量必须有界是配额的存在理由）；若改为判定时对版本行 FOR UPDATE 并持有到提交，则所有写版本命令在整个事务期间串行，直接回归 218 AC#4 已关闭的「不同任务并发上传不再串行」。两种简单实现各违反一条已验收的保证，规范未给出第三种方案。测试盲区：engine.spec 只覆盖「配额判定覆盖上传、分叉与接替登记三处调用点」，repository.integration.spec 的并发用例是「并发合并」——合并恰好不判定配额；没有任何用例覆盖同一空间两条并发上传同时撞上配额边界的场景（AC#5 的「另开一个标签页」是顺序操作）。
- 建议：在 248 技术笔记明确判定语句的锁模式（如判定时 FOR UPDATE 版本行并接受串行化、或以可序列化隔离重查判定），并补一条同一空间两条并发上传同时撞配额边界的集成用例。
- 比对说明：旧评审 D-30～D-37 只覆盖预算门、配额只增不减与 dependsOn 清单，未触及「判定语句锁模式 vs 218 AC#4 并发上传不串行」的冲突，配额并发用例盲区也无人提

#### [major] 262 称「本机提交历史」留在原处，与 229/228 已定义的下线直接矛盾 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-262-one-step-submit-request-merge.md:108（新增）
- 证据：262 技术笔记写「状态条里的其余部分不动，ADMIN-US-228 定为锚点的『本机提交历史』（data-commit-id、data-author-id）留在原处」。但 229 在 In Scope 第 41 行明确「…任务状态条的版本信息行与『本机提交历史』列表下线」，技术笔记 161 行写「随它一起下线」并给出替代锚点（sync-result 的 data-branch-head、230 的 pull-version），实现文件 175 行写「删除…版本信息行（meta()）与『本机提交历史』（localHistory()）」；228 迁移清单 103/124/142 行同样写「版本信息行与『本机提交历史』列表随旧按钮一起由 ADMIN-US-229 删除」「localCommits 助手随之…改读这两处」。失败场景：阶段 1 合入 229 后 localHistory() 已不存在，阶段 6 实现 262 时其「状态条其余部分不动、本机提交历史留在原处」的指令无法执行，两条故事对同一 UI 元素的去留直接冲突，必须回改其一。
- 建议：把 262 该句改为「锚点已被 229 的 data-branch-head/pull-version 接替」，并同步核对其 AC 与技术笔记中所有引用「本机提交历史」的位置。
- 比对说明：旧评审 262 分节 F-30~F-34 与全文 grep「本机提交历史/版本信息行/localHistory」均无此条；「锚点与 229/228 下线矛盾」旧评审未见

#### [minor] 目标「关系模型的推拉同步」未勾选，但其点名的 US-037/038/227/228 已全部 Done — requirements/epics/epic-004-future-features.md:36（新增）
- 证据：第 36 行目标「跨仓推送按外键依赖排序，多对多关联与双向一对一能同步，dev-rxdb-supabase 有关系数据的端到端演示」仍未勾选；对应故事 US-037（外键依赖排序）、US-038（双向一对一断环）、US-228（多对多）、US-227（关系数据 demo）在 status-overview 与 roadmap 批次 9 中均已 Done、roadmap 批次 9 表逐行标「已交付」。勾选框要么补勾，要么写明仍未满足的部分，现状会被读成「该目标还没做完」。
- 建议：补勾该目标，或写明仍未满足的部分。
- 比对说明：根 epic-004 目标「关系模型的推拉同步」未勾选而 US-037/038/227/228 均已 Done；旧评审未见覆盖根 epic-004

#### [minor] 「当前交付」叙述过期：US-223/224 已 Done，仍写「尚未合并，不标 Done」 — requirements/epics/epic-004-future-features.md:41（新增）
- 证据：第 40～41 行写「2026-10-28 owner 授权完成 US-223 / US-224……两条故事待评审，AC 全部通过……尚未合并，不标 Done」。US-223（UPDATE 落库语义）与 US-224（级联删除变更日志）现在均为 Done（status-overview 第 122～123 行），roadmap 批次 3 也已收尾。这是带日期的过程叙述留在 Epic 正文里，违反根 CONVENTIONS「只写当前结论」；且「尚未合并，不标 Done」与五态定义「Done 在实现 PR 内直接标，合并即生效」的现行口径相反。
- 建议：删除该段过程叙述或改写为当前结论。
- 比对说明：根 epic-004「当前交付」过程叙述过期（US-223/224 已 Done 仍写尚未合并不标 Done）；旧评审未见覆盖

#### [minor] epic-016 YAML 为 Done，但「目标」六条全部未勾选 — requirements/epics/epic-016-local-change-workbench.md:92（新增）
- 证据：frontmatter 第 3 行 status: Done，而第 92～97 行六条目标全部是 `- [ ]` 未勾选，且每条目标点名的故事（US-230、US-231、US-232、US-233、US-316、US-317、US-318）在 status-overview 中均已 Done、roadmap 批次 10 各步骤也标「已交付」。对照 epic-002（Done 且 5/5 目标勾选）与根 status-overview 第 292 行「Epic 关闭还须满足其当前承诺目标和实际发布验收」，Done 的 Epic 应把已达成目标勾上，否则读者无法区分「目标已达成」与「目标被放弃」。
- 建议：勾选已达成的六条目标（或写明被放弃的部分）。
- 比对说明：根旧树 epic-016 YAML Done 但六条目标全部未勾选；旧评审 G-29 只覆盖 Admin 树 ADMIN-EPIC-*，根旧树 epic 未见覆盖

#### [minor] 即办清单仍写批次 8/9/10/11「待 owner 评审合入」，与 YAML 状态及同一文件的批次表「已交付」矛盾 — requirements/roadmap.md:48（新增）
- 证据：第 44～55 行「即办清单」写「批次 8、9 的 6 条故事 AC 全部通过，待 owner 评审合入」「批次 10 的 9 条故事……待 owner 评审合入」「批次 11 两条故事待 owner 评审合入」，且第 46 行自称「当前分支 supabase-log-access-baseline 上的计划」（当前分支是 admin-template）。这些故事的 YAML 已全部 Done（status-overview 第 103、118、120 行等），本文件第 147～176 行的批次 8/9/10/11 表格也逐行标「已交付」。同一文档内两份结论相反；按根 CONVENTIONS「过程留档的去向」，该节应删除或改写为已完成事实。
- 建议：删除该节或改写为已完成事实（批次表已标「已交付」）。
- 比对说明：根旧树 roadmap 即办清单过期（批次 8/9/10/11 已 Done 仍写待 owner 评审合入，与同文档批次表矛盾）；G-30 针对 Admin 树 roadmap，根旧树未见覆盖

#### [minor] Done 故事实现文件清单指向已删除的 switch_transaction_id.ts — requirements/stories/adapter/US-201-sqlite-adapter.md:47（新增）
- 证据：第 47 行「实现文件」与第 40 行技术笔记都写 `packages/rxdb-adapter-sqlite-core/src/version/switch_transaction_id.ts`（事务 ID 切换），但该文件已被 PR #122（ac4b092d「重构 worktree 功能」）删除，当前目录下是 execute_switch_actions.ts / switch_branch.ts / switch-result.utils.ts 等。能力本身存在（分支切换已交付并被 epic-006 引用），属重构后文档未随迁移；读者按实现文件找入口会扑空。
- 建议：把实现文件与技术笔记的路径更新为现行文件（switch_branch.ts 等）。
- 比对说明：旧评审未见（其 ADMIN-US-201 节讲的是 Supabase 登录故事，非根 sqlite 适配器故事；switch_transaction_id.ts 失效路径无人覆盖）

#### [minor] Done 故事实现文件清单指向已删除的 switch_transaction_id.ts — requirements/stories/adapter/US-201-sqlite-adapter.md:47（新增）
- 证据：第 47 行「实现文件」与第 40 行技术笔记都写 `packages/rxdb-adapter-sqlite-core/src/version/switch_transaction_id.ts`（事务 ID 切换），但该文件已被 PR #122（ac4b092d「重构 worktree 功能」）删除，当前目录下是 execute_switch_actions.ts / switch_branch.ts / switch-result.utils.ts 等。能力本身存在（分支切换已交付并被 epic-006 引用），属重构后文档未随迁移；读者按实现文件找入口会扑空。
- 建议：把实现文件与技术笔记的路径更新为现行文件（switch_branch.ts 等）。
- 比对说明：Done 故事实现文件指向已被 PR #122 删除的 switch_transaction_id.ts；旧评审 R 组只覆盖 Admin 树 201～224，根旧树 adapter 故事未见覆盖

#### [minor] 脚本路径漏写 apps/dev-rxdb-p2p/ 前缀，与同文件第 115 行自相矛盾 — requirements/stories/future/US-713-p2p-admin-console.md:106（新增）
- 证据：第 106 行写「`scripts/admin-secrets.mjs | wrangler secret bulk`」「`scripts/dev-vars.mjs` 写入……`scripts/e2e-admin-user.mjs` 在 Worker 启动前建好管理员」，但仓库根 scripts/ 下没有这三个文件；同文件第 115 行「实现文件」正确写为 `apps/dev-rxdb-p2p/scripts/`（supabase-stack.mjs、dev-vars.mjs、e2e-admin-user.mjs、admin-secrets.mjs 确实都在该目录）。读者按第 106 行的路径复现部署/接线步骤会找不到文件。
- 建议：第 106 行补 apps/dev-rxdb-p2p/ 前缀。
- 比对说明：脚本路径漏 apps/dev-rxdb-p2p/ 前缀与同文件第 115 行自相矛盾；旧评审未见覆盖根旧树 future 故事

#### [minor] 能力矩阵 US-201 行仍写「会话由协作包 AuthSession 持有」，未随 US-223 更新为平台会话层之上的口径，与同表第 37 行和 D-10 第 2 条不一致 — rxdb-admin-template/requirements/capability-matrix.md:18（新增）
- 证据：US-223 已 Done（已核实协作包 client/session.ts 实际 `new SupabaseSession(...)` 建在 `@aiao/rxdb-adapter-supabase/session` 平台会话层之上，平台 US-237 Done）。本表第 37 行与 D-10 第 2 条的现文都是「AuthSession 建在平台会话层 SupabaseSession 之上」，而第 18 行描述的是 US-223 之前的持有关系。同一张表对当前会话归属给出两种描述。G-36 只覆盖了验收列用词，未覆盖这一处状态行内容过时。
- 建议：第 18 行改为与第 37 行一致的口径。
- 比对说明：能力矩阵 US-201 行状态内容过时（会话仍写由协作包 AuthSession 持有，与同表第 37 行及 D-10 第 2 条相反）；G-36 只覆盖验收列用词，旧评审未见此行内容问题

#### [minor] D-15 新增句「『需要处理』收影响本机未推送内容…」缺定义引号，「收影响」成病句，验收与契约写作者读不懂定义边界 — rxdb-admin-template/requirements/decisions.md:127（新增）
- 证据：该句是评审后新增文本。按上下文应为「「需要处理」收「影响本机未推送内容、或本机发出而结果未确认的请求」等要在这台设备上处置的事」，即「收」=收录、定义部分需加引号。现文缺引号后「收影响本机未推送内容」被读成动宾短语「收影响」，语义断裂。这条恰好是「需要处理」的正确定义（C07 计量与 232 都依赖它），定义表述含混会直接影响契约条款的理解。
- 建议：补引号并改为「收「影响本机未推送内容、或本机发出而结果未确认的请求」等…」，消除「收影响」歧义。
- 比对说明：D-15「收影响」缺定义引号成病句，该句为评审后新增文本，旧评审基线无此句未见覆盖

#### [minor] D-16 新增「ADMIN-US-250 的撤销边界那条 AC 标有保留，其余照常交付」——「标有保留」机制不受产品门禁支持，是评审 E-09/A-17 根因在决策层的扩散 — rxdb-admin-template/requirements/decisions.md:138（升级，旧条目 E-09）
- 证据：这是评审后新增的句子（基线无此句）。E-09/A-17 已核实：产品门禁 check-requirements.mjs 要求 Done 故事的 AC 全部 ✅，没有候选豁免，「标有保留（⚠️）」的 AC 会让 250 停在 In Review、连带卡住下游。CONVENTIONS.md 第 28 行（Done 要求 AC 全 ✅）与第 39 行（新增候选 AC 等格式须先补门禁支持与回归夹具）都与此相抵。现在这条「不能兑现的交付口径」被写进了决策层，而评审给出的三种处置（226/计划/250 统一说法、AC#7 拆开）没有一个落到 D-16 文本里。
- 建议：按评审三种处置之一改写 D-16 该句（推荐「AC#7 拆开、其余照常交付」），或先补门禁对「保留」状态的支持再写进决策层。
- 比对说明：E-09/A-17 报过的「标有保留（⚠️）」AC 无门禁支持问题随评审后新增的 D-16 句子扩散进决策层，评审给出的三种处置均未落到 D-16 文本

#### [minor] 产品 reviews/README 仍写「本目录只保留旧记录（目前没有）」，与目录里新增的 357 条设计评审文件及 CONVENTIONS 的归属规则不符 — rxdb-admin-template/requirements/reviews/README.md:5（新增）
- 证据：本目录实际存放 requirements-design-review-2026-11-30.md（3280 行、357 条发现），它不是「早先写下的旧记录」，也不是 CONVENTIONS.md 第 11 行规定的 RV 记录（RV 在仓库根 requirements/reviews/<projectKey>/）。设计评审文件这一新类型在该目录既无 README 说明、也无 CONVENTIONS 登记位置，读者无法判断它该在哪里建、关闭后如何归档。评审 G-31 只涉及 RV「通过」结论的登记位置，未覆盖这份文件本身的归属登记。
- 建议：更新 README 说明设计评审文件的类型与用途，并在 CONVENTIONS 登记其建档与归档规则。
- 比对说明：357 条设计评审文件本身的类型归属与归档规则在 reviews/README 与 CONVENTIONS 均无登记；G-31 只涉及安全评审「通过」结论的登记位置，旧评审未见

#### [minor] 阶段 1/2 故事顺序与计划「按依赖先后列出」的顺序不一致，且未说明顺序无含义 — rxdb-admin-template/requirements/roadmap.md:23（新增）
- 证据：plans/sync-workbench-redesign-tasks.md 第 244、252 行声明「各阶段的故事按依赖先后列出」：阶段 1 为 227→237→238→249→250→230→229→228（228 注明「用例迁移与功能并行，最后标 Done」），阶段 2 为 231→232→251→234→235→239→236→252。roadmap 阶段 1（第 23～30 行）把 228 排在第 2 位、229/230 对调，阶段 2（第 32～43 行）把 251 提到最前，且没有任何一句说明顺序无含义。按 roadmap 的顺序取故事开工会违背计划的依赖序：228 依赖 229/230/237/238/249 交付后的新术语与入口（既有评审 A-31 也确认），若照 roadmap 把它当第 2 条交付，Done 条件与依赖序都对不上。既有评审 G-30 只指出门禁不核对计划与 roadmap 的阶段「成员」是否一致，未指出同阶段内的顺序差异。
- 建议：roadmap 加一句「阶段内顺序以计划的依赖序为准」，或直接对齐计划顺序。
- 比对说明：阶段 1/2 内故事顺序与计划「按依赖先后列出」不一致且未声明顺序无含义；G-30 只核对阶段成员一致、未指出顺序差异，旧评审未见此点

#### [minor] 215 实现文件段未登记当前 Presence 实现入口且未注明为原实现入口：chrome.ts（presence() 下拉）在 215 与 219 均未登记，discussion.ts/pr-view.ts 全文无 presence 代码；workspace-feed.ts 在 ADMIN-US-219 实现文件段有登记，故缺口主要在 215 自身清单与 chrome.ts — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-215-presence.md:55（新增）
- 证据：故事自 2026-11-18 起（ADMIN-US-219）在线状态已改为 Realtime Presence，代码实现在 client/workspace-feed.ts（sessionsOf、trackPresence 载荷）与 client/chrome.ts（presence() 下拉），但实现文件段仍只列 server/discussion.ts、client/mount.ts、client/pr-view.ts（原实现入口）。证据区自述的「2026-11-18 起改用 Realtime Presence」与实现文件清单对不上，按清单复验会找错入口（discussion.ts 是评论锚点实现）。
- 建议：补列 workspace-feed.ts 与 chrome.ts，或注明该段为原实现入口。
- 比对说明：旧评审无 215 独立分节；R-31/R-34 只覆盖 215 AC#3 阈值与 Presence 冒用局限，实现文件段漏列 workspace-feed.ts/chrome.ts 未被覆盖

#### [minor] 指定审核人名单（stage.reviewers）已实现并被证据声明验证，但 In Scope 与全部 AC 均未声明该能力 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-216-multi-level-approval.md:26（新增）
- 证据：代码 `server/governance.ts` 第 283 行按 `stage.reviewers`（指定审核人名单）校验批准资格，验收证据行也声明「engine 与三端浏览器分别验证……指定审核人列表及伪造阶段请求拒绝」。但 In Scope 只写「每阶段所需角色和人数」，7 条 AC 均无「指定审核人」相关的前置与预期（AC#2 只覆盖人数门槛）。属「代码已实现但需求未标注」的 traceability 缺口；评审 2026-11-30 的 357 条发现未覆盖这一点（其 C-32/D-03 讨论的是 241/243 对名单的使用，非 216 自身的范围缺失）。
- 建议：In Scope 补一条「阶段可指定审核人名单」，或删去证据中的相应表述，二选一使需求与证据对齐。
- 比对说明：stage.reviewers 已实现但 In Scope/AC 未声明；旧评审 C-32/D-03 只谈 241/243 对名单的使用，216 自身范围缺口未见

#### [minor] AC#8 未覆盖「根需求改写清单」中 US-527 注记与 schema 版本改正两项 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-226-tech-validation-platform-gap-stories.md:68（新增）
- 证据：技术笔记「根需求改写清单」（line 162-170）共五项：三个 epic 的改写、根 US-527 的验收证据位置注记、根 US-314/release-plan 的 schema 版本改正登记。In Scope（line 37）与 AC#8 的预期结果只断言三个 epic「按改写清单逐条改完」与缺口立项，后两项没有任何 AC 覆盖。已核实 packages/rxdb/src/system/migration.ts:61 的 RXDB_SYSTEM_SCHEMA_VERSION = 9，即根文档写 8（7→8）与代码不一致是真实存在的已知缺陷，而其补救动作「立项时登记给平台负责人改正」与 US-527 的注记都不在 AC 断言里：故事以「全部 AC 通过」标 Done 时这两项可以被跳过，门禁对它们无约束。置信度中：可被解释为 AC#8 立项步骤的隐含内容，但 AC 文本未列举，属门禁盲区。
- 建议：AC#8 明确列举后两项（US-527 注记、schema 版本改正登记）为验收内容。
- 比对说明：AC#8 未覆盖改写清单后两项（US-527 注记、schema 版本改正），A-18 只提签字步骤未提清单覆盖

#### [minor] 状态变化：G-24/A-10/E-02/A-19/B-41 涉及本分块的部分已修复 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-230-explicit-pull-visible.md:10（新增）
- 证据：既有评审称「44 条里只有 260 把 226 写进 dependsOn」（G-24/A-10）、「226 capabilities 只有三项」（A-19）、「236 dependsOn 缺 229/234/239」（B-41）、「249 缺 226」（E-02）。当前文件已修复：230（本行）、249（第 10 行）、266（第 10 行）的 dependsOn 均含 ADMIN-US-226；226 的 capabilities（第 11 行）已补全六项 [US-306, US-314, US-319, US-302, US-320, US-217]；236 的 dependsOn（第 10 行）已补 234/239，且 229 的依赖改写为「按变更写入的入口…由先开工的故事交付」（236 第 90 行），不再硬依赖 229。E-02 建议的「249 dependsOn 加 250」仍未采纳（249 与 250 仍是单向 250→249）。
- 建议：已修复部分可销账；249→250 的边需确认是否按传递依赖处理，若不补请在 249 注明理由。
- 比对说明：230 三条 AC 直接断言 238 交付物却不列 238，与同批 249 声明不对称；旧评审 C-01/G-24/A-10 只涉 226 与反向链，未见此边

#### [minor] 234 的 dependsOn 缺 227/229/249/250 四条阶段 1 硬依赖 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-234-device-only-content-protection.md:10（新增）
- 证据：234 的实现直接建立在四条阶段 1 交付物上：实现文件 118 行修改 sync-workbench.ts（「ADMIN-US-227 新增」），119 行修改 space-lock.ts（「ADMIN-US-250 新增」）并依赖 250 的独占段与 release/leave；101 行删除 229 的导出件库（「ADMIN-US-229 超限分批时的导出件库…派生函数由 client/push-split.ts 导出」）；92 行依赖 249 的「每条分支一个键」的本机记录结构。dependsOn 只有 [223,231,232,237]，References 虽把这些列为「前序阶段」，但门禁 check-requirements.mjs 只校验 dependsOn 目标存在与无环，不校验完备性，缺链不会被机器发现。与 231/232/237 同类、同阶段的前置被列入 dependsOn 而 227/229/249/250 没有，取舍不一致。
- 建议：dependsOn 补 227/229/249/250。
- 比对说明：B-32 只覆盖缺 231（已补）；缺 227/229/249/250 四条阶段 1 硬依赖为旧评审未点名的同类新缺口

#### [minor] 236 capabilities 缺 rxdb:US-313，而正文把 dropStorage 登记在其名下 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-236-local-copy-self-check-repair.md:11（新增）
- 证据：前置的平台能力（第 55 行）把「sqlite-wasm 适配器的 dropStorage()」列为已有能力，References（第 144 行）自列「平台能力：US-313 只读检出位（dropStorage() 目前登记在它名下）」——按 CONVENTIONS 平台能力应进 capabilities，但 frontmatter 只有 [rxdb:US-319, rxdb:US-306, rxdb:US-320, rxdb:US-305]。与既有评审 E-08（249/254 缺 US-314/US-319）同款，但 236 未被其覆盖。
- 建议：capabilities 补 rxdb:US-313。
- 比对说明：capabilities 缺 rxdb:US-313，E-08 只覆盖 249/254 的 US-314/US-319，236 未被其覆盖

#### [minor] 239 的 dependsOn 缺 ADMIN-US-237（载入状态记录与触发都由 237 交付） — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-239-first-load-offline-import-local.md:10（新增）
- 证据：按 ADMIN-US-001 技术笔记「dependsOn 只表示应用内硬依赖」，239 与 237 是硬依赖：239 技术笔记 102 行写「载入状态记在 ADMIN-US-237 的空间级本机记录里…沿用同一个宿主与 space-unavailable 的位置」，104 行写「阶段 1 由 ADMIN-US-237 把首次载入放进独占段」，进度页 139 行也复用 237 的宿主。237 交付首次载入的触发、空间级记录结构与独占段接线，239 只是在其上加进度与续传。但 dependsOn 为 [204,229,230,238,249,250]，References 把 237 归为「相关」而非「前置」。失败场景：按 dependsOn 图排期时 239 可能先于 237 开工，实现时发现空间级记录与载入触发均不存在。
- 建议：dependsOn 补 237。
- 比对说明：C-25 只覆盖 239 缺 230（已补）；缺 237（载入状态记录与触发宿主）为旧评审未点名的同类新缺口

#### [minor] AC#1 前置写「部署分三种」却列出四种部署/账号情形 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-240-first-use-guidance-empty-states.md:55（新增）
- 证据：「部署分三种：已开放自助创建、未开放（上限为 0）、上限为默认的 5 个、本账号自助创建过 5 个且都已退出或被移出」——实际是四种情形（第四种是『已达上限』）。这是按 C-26 建议补入『已达上限』情形后残留的计数不一致，预期结果里「已达上限」的断言（已创建 5 个、上限 5 个、入口停用）是齐全的，只差前置列的「分三种」二字。
- 建议：把「部署分三种」改为「部署分四种」。
- 比对说明：「部署分三种」计数残留，是 C-26 修复补入第四情形后新产生的计数不一致，旧评审未见

#### [minor] 创建向导未规定在途提交守卫，双击会生成两个幂等键并建成两个同名空间 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-244-self-serve-team-space-lifecycle.md:74（新增）
- 证据：`operationId` 在「每次点创建时生成（crypto.randomUUID()），重试时复用」（第 108 行），幂等只按（创建者、幂等键）去重；AC#2 的并发场景只有「两个标签页同时各点一次」且前置为已创建 4 个，第二次被拒的原因是上限而不是重复提交。为什么错：单标签页内双击创建会铸出两个不同的 operationId，事务级咨询锁只串行化、不合并两次提交，配额未满时（如 0～3 个空间）两次都会成功。失败场景：用户在向导里连点两次「创建」（或表单回车抖动），得到两个同名空间、已创建数加 2，第二个空间的产生完全静默（两个成功回执都显示「创建成功」）；故事对「创建中」期间提交按钮是否停用、向导是否防重入没有任何规定，交付时无 AC 可验证。置信度中等：若实现方按惯例在提交后停用按钮则该问题不出现，但故事文本未写这条约束，验收也测不到。
- 建议：在 244 补「创建中停用提交按钮（防重入）」的约束，并加进 AC#2 的负例。
- 比对说明：创建向导在途提交守卫（双击铸两个幂等键）旧评审 D-08~D-16 未覆盖

#### [minor] 编号相等但内容指纹不同的空间被当作「应用较旧」处置，给用户的刷新指引无法解除该状态 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-246-entity-space-declaration-schema-rollout.md:136（新增）
- 证据：客户端判定规定「内置编号 == 空间编号」时再比对内容指纹，不同即按「应用较旧」处理（停拉取、提示「应用有更新，刷新页面后可用」），仅在控制台报配置错误。为什么错：「应用较旧」的两种出路（刷新载入新应用、或按「应用较新」等部署方升级）都解除不了这个状态——刷新加载的仍是同一个应用、同一份内置编号与指纹，用户会陷入「刷新→仍停用」的循环；真实原因是部署清单内容漂移（如绕过指纹门禁发布）。失败场景：部署方发布一份内容变了但编号未提高的清单且空间已登记它（绕过本故事的清单门禁），全体成员拉取被停用并反复看到「刷新页面后可用」，实际永远不可用，且界面上没有任何指向部署方的说明。置信度中等：该状态被指纹门禁与「schema 命令只接受部署清单」双重挡住、属防御分支，但一旦进入则无用户出路。
- 建议：改为独立的配置错误状态与文案（如按「应用较旧」处置但文案写「联系部署方核对数据模式」），或在 AC 中补一条负例。
- 比对说明：编号同指纹不同按「应用较旧」处置无出路；旧评审 D-20~D-25 未覆盖该防御分支

#### [minor] dependsOn 缺 ADMIN-US-233（直接声明缺失，且与同写 233 通知列/类别的 243/244/245 三故事不一致）：248 的用量通知写入 233 迁移交付的 kind/details 列与可空 pr_id、并扩充 233 的通知类别清单，233 却不在依赖清单。注意 233 已在 248 的传递闭包内（244 与 243 均直接依赖 233），依赖链并未断裂、排图也不会把 248 置于 233 之前；实际影响限于直接依赖未声明、裁剪分析需走 243/244 才能追到 233 的可追溯性瑕疵 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-248-space-scale-quota-retention.md:10（新增）
- 证据：248 的 dependsOn 为 [217, 218, 226, 229, 230, 232, 239, 243, 244]，未含 233；而范围边界与技术笔记明确写着「通知表的类别与详情列、可空的变更请求列：[ADMIN-US-233] 的迁移（阶段 3）已引入，本故事只加一个类别，不改表结构」（第 67、135 行），并在 server/pg-workspace.ts 的 publish() 里写 kind 为 quota-near-limit 的通知行。为什么错：写入通知的 kind/details 列是 233 迁移交付的表结构，248 的通知代码与迁移依赖它；这与本 chunk 第一轮发现的同类问题（E-19：251 缺 250/229；G-24：233 缺 226）同型。具体失败场景：233 因故裁剪或推迟时，248 的用量通知写入直接列不存在错误；依赖图/裁剪分析按 dependsOn 计算会把 248 排在 233 之前。注意 248 的依赖清单里有 244，而 233 步骤二写明其迁移「排在 243、244、245 写各自通知之前合入」，说明按文档 244 本身传递依赖 233 的迁移——dependsOn 缺 233 使这条迁移依赖链在 248 处断裂。
- 建议：dependsOn 补 233，与同类（E-19/G-24）一并处理。
- 比对说明：D-34 只点名 243/232/226，248 依赖 233 迁移交付的通知表 kind/details 列这条边旧评审未提

#### [minor] 250 体量与 258/259 相当、含三类能力，却没有「交付阶段」表 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-250-local-consistency-multi-tab-undo-boundary.md:64（新增）
- 证据：根 CONVENTIONS 规定大故事用「## 交付阶段」表分段。既有评审 F-15 以同一理由点名 258/259，但 250（230 行、9 条 AC，含锁与通道、跟随与遮罩、撤销边界三类可独立交付的能力）同样没有交付阶段表；229、234、239、243、262 都有。撤销边界一节还按 V7 结论有条件交付（技术笔记第 180 行），没有分段表时实现 PR 无法按阶段逐步标 AC，任一段卡住整条无法关闭。
- 建议：为 250 补「## 交付阶段」表，按三类能力分段并标注各段 AC。
- 比对说明：F-15「缺交付阶段表」同款问题只点名 258/259，250（三类能力、230 行）未被覆盖

#### [minor] 查看改动复用无上限的 admin_commit_path()，违背分块内既定的有界读取纪律 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-254-team-branches-transfer.md:98（新增）
- 证据：254 技术笔记「查看改动」写明「沿分支起点到云端分支头取版本链（admin_commit_path()）与各版本的改动」。已核实 admin_commit_path()（supabase/migrations/202611180002_exchange_commits.sql:98-116）是递归 CTE、沿第一父链走完全程、无 LIMIT/上限；230 的技术笔记（line 101）自己把「没有上限、不带元数据」列为其不合用的原因。254 为一条长期推送的分支（数百上千个版本）做查看改动时，单次响应随版本链线性无界增长，与 217 AC#6 的有界读取预算、218 的有界命令成本、230 新读取函数「最近至多 100 个版本」、259 分页读取「读的行数只与页大小有关」的口径相悖。254 未对该链做任何上限、分批或分页说明。置信度中高：事实链已核实，属新故事引入的设计缺口而非既有缺陷。
- 建议：254 为该链加上限/分批/分页说明（如复用 230 的有界读取函数，或按页取版本链）。
- 比对说明：查看改动复用无上限递归 CTE admin_commit_path()，与 A-50 同型但 A-50 针对 230 的 ↓N，254 该链旧评审未见

#### [minor] 255 的 dependsOn 缺 ADMIN-US-226（V5 补充观测决定 AC#2 一项的交付形态） — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-255-readable-diff-conflict-resolution.md:10（新增）
- 证据：255 技术笔记 91 行写「formatEntityFieldValue 的主入口能否在协作包的单测环境加载，由 ADMIN-US-226 随 V5 的补充观测确认…能，就把它加为依赖直接复用；加载不了时立缺口 20…期间…带格式的数字与日期时间先按原值显示，AC#2 的这一项标有保留」。与 255 同类的 250（V3/V4/V7 决定 AC#7 与锁的降级形态）和 247（V8 决定是否开工）都把 226 列进 dependsOn，255 却只有 [210,211,225]。验证结论直接改变 255 的交付内容与 AC 状态，dependsOn 缺失使 226 的结论与 255 步骤一之间没有可追溯的依赖边。
- 建议：dependsOn 补 226。
- 比对说明：旧评审 255 分节 F-01~F-03 与 G-24 名单均未覆盖 255 缺 226（V5 补充观测决定 AC#2 交付形态）

#### [minor] dependsOn 缺 ADMIN-US-242：256 直接登记进 242 的 space-features.ts 与命令矩阵，而同样登记进该表的 260 却列了 242 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-256-update-branch-local-or-unreviewed.md:10（新增）
- 证据：256 的 dependsOn 为 [226, 230, 232, 235, 255]，而技术笔记（第 118 行）与实现文件（第 144-145 行）写明「ADMIN-US-242 的 space-features.ts 登记『更新分支』……接替登记同时加进 server/space-features.contract.spec.ts 的命令矩阵」——即 256 修改 242 交付的文件并扩充 242 的契约矩阵（AC#7 的负例夹具依赖该矩阵）。为什么错：这是硬性的同一产物依赖，不是仅靠阶段先后（242 阶段 3、256 阶段 4）就能保证的——若 242 因故延后或裁剪，256 步骤一的契约矩阵登记无处落地。对照组：260（阶段 5）同样向 space-features.ts 登记「新建工作树」，其 dependsOn 明确列出 242（第 10 行）；248 也把 242 的表纳入规划。具体失败场景：按 dependsOn 生成交付顺序图或做裁剪分析时，256 会被排在 242 之前或与之并行，落地时在还不存在的 space-features.ts 上登记，或契约测试引用 242 的矩阵夹具失败。
- 建议：dependsOn 补 242。
- 比对说明：F-06/G-24 只覆盖 258/226 两条边，256 改 242 的 space-features.ts 与契约矩阵这条边旧评审未提（253/254/258 各有同款条目、256 没有）

#### [minor] dependsOn 缺 259 属实（与同批 262 的 dependsOn、以及 264 自身对 243/263 的处理不一致，audit-text.ts 是 259 交付、264 修改的文件）；但 259 是 Medium/阶段 5，不在计划可裁剪项，「被裁剪」风险弱，实际风险是 259 顺延或按 dependsOn 排期 264 先于 259 交付 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-264-keep-approvals-on-clean-advance.md:10（新增）
- 证据：264 的 dependsOn 为 [209, 212, 216, 243, 254, 262, 263]；而第 110 行写明「交付时在它的事件文案登记表（client/audit-text.ts，由 ADMIN-US-259 新增）里扩展两项」，实现文件第 141 行再次列出「client/audit-text.ts（由 ADMIN-US-259 新增）—— policy 带出开关的前后值，merge 写明沿用关系」。为什么错：audit-text.ts 是 259（阶段 5）交付的产物，264（阶段 6）直接修改它并称「259 的完备性测试不受影响」——这是一处显式的同一文件依赖，dependsOn 却没有 259；且 264 的审计呈现依赖 259 的事件文案机制。具体失败场景：259 被裁剪或顺延（它本身是 Low/可裁剪类目的相邻故事），264 交付时 audit-text.ts 不存在，实现文件里的「扩展两项」无从落地；按 dependsOn 做阶段 6 排期时 264 可能被排到 259 之前。
- 建议：dependsOn 补 259。
- 比对说明：F-39/F-40 未涉及 dependsOn，264 改 259 交付的 audit-text.ts 而 dependsOn 缺 259，旧评审未见

#### [minor] 266 dependsOn 缺 ADMIN-US-259/240/258/265，其 AC 断言由这些故事交付的界面与文案 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-266-personal-space.md:10（新增）
- 证据：AC#1 断言「审计页把它显示为可读的『创建了个人空间』，不是『未登记的事件』」——审计页与事件文案登记表由 ADMIN-US-259（阶段 5）交付（266 技术笔记第 87、108 行自己写明要在 259 的 client/audit-text.ts 登记、完备性测试拦漏登记）；AC#1 还断言 240 的引导页排布；AC#2 断言 258 的版本呈现（「标『直接推送』…（ADMIN-US-258 的呈现）」）；AC#3 断言 265 的铃铛与在线成员不渲染。dependsOn=[226,234,238,242,244,248,261] 均未列。与既有评审 C-25/F-19 同款问题，但 266 不在其覆盖名单内（F-44 只提缺 AC，未提 dependsOn）。按阶段顺序 259/240/258/265 都在 266 之前，实际影响有限。
- 建议：dependsOn 补 259/240/258/265，并与 C-25/F-19 同款缺口一并整改。
- 比对说明：dependsOn 缺 259/240/258/265，与 C-25/F-19 同款缺口但 266 未被覆盖（F-44 只提缺 AC 未提 dependsOn）

#### [minor] 267 的 dependsOn 漏列 242/237/250 属实（三者交付物均被直接改动，只在 References 列为「相关」），但「261 列 249/250」的惯例例证不成立，且经 266/246 传递闭包故事级排期已被覆盖；实际缺口是步骤一未把 250 记为依赖（却在其独占段内执行并改其占用表）与依赖图看不到交叉改动 — rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-267-migrate-local-data-into-personal-space.md:10（新增）
- 证据：当前行为：dependsOn 为 [204, 222, 234, 239, 246, 247, 266]，但技术笔记与实现文件明确要改 242 持有的 `space-features.ts` 及其契约测试（登记「备份页」行、给适用空间加第三种取值「只限个人空间」，第 132/160 行）、237 持有的 `client/space-directory.ts`（加 `backup` 段，第 132/159 行）、250 的占用表（加「搬入本机数据」行并在其独占段内执行，第 112 行）。为什么错：这组故事的 dependsOn 惯例是「改动对方文件即列为前置」（如 246 因扩展 space-features.ts 而列 242，261 因改 branch-state.ts 而列 249/250），267 破坏了这个惯例。失败场景：按 dependsOn 排期或做影响面分析时，267 会被排在 242/237/250 之前开工，届时改动的文件（space-features.ts、space-directory.ts、占用表）尚不存在；依赖图工具也看不出这三条交叉改动。
- 建议：dependsOn 补 242/237/250，且步骤一明确把 250 记为依赖（在其独占段内执行并改其占用表）。
- 比对说明：旧评审 F-47④/R-06 只提 267 dependsOn 缺 234/247/268/226，未涉及 242/237/250 及步骤一的 250 依赖

### 2.2 与旧评审重复的发现（映射表，全文不重复收录）

| 新评审位置 | 旧条目 | 说明 |
| --- | --- | --- |
| rxdb-admin-template/requirements/decisions.md:187 | D-10 | D-21 已按 D-10 的非推荐分支拍板终身计数，但 D-10 附带要求的「名额用尽出路（部署者调高上限）」仍未写入 D-21 与 244 AC#2，D-10 未关闭（另纠正：计划 542 行推荐列已有该出路表述） |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-218-delta-commits-bounded-cost.md:91 | R-21 | R-21 原话即「实现文件写『尚未实施』」，新评审确认该占位文字至今未随 Done 更新，同一问题仍在 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-219-supabase-native-read-realtime.md:43 | R-31 | R-31 已报 219 AC#4「计划规定的时限」在计划里没有数字；时限仍无定义 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-221-task-drafts-on-working-tree.md:68 | R-24 | R-24 已报 AC#4 ✅ 无换实体的应用级 e2e；现状仍标 ✅、证据自认无应用级 e2e，未按建议降级或补 e2e |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-229-explicit-push.md:10 | G-24 | G-24 已点名 229 缺 226 依赖；现仅补了 A-41 的 250，226 仍未列入，G-24 未闭环 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-233-permission-change-feedback.md:106 | B-26 | B-26 已写「A 设备标已读会让 B 设备（没有条目、照常显示）一并变成已读、是否预期没写」，同根因的跨设备已读副作用细化 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-239-first-load-offline-import-local.md:132 | C-18 | C-18 副作用二已报导入批次混入既有未推送修改；现仅补预览提示文字，该路径仍无 AC 断言 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-247-team-space-search-dashboard.md:10 | D-26 | D-26 已报同缺口；226/242/250/265 已补、231（AC#3/AC#4 的同步中心）仍缺 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-258-version-history-compare-restore.md:10 | F-12 | F-12 已报同缺口；230/231/250 已补，227/237/242 仍缺 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-261-direct-push-to-main.md:176 | D-04 | 与 D-04（F-25④同款）同一缺口：261 技术笔记已定义改档处置但 AC#1～#9 仍无断言，D-04 的 AC 缺口残留 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-265-review-inbox-notifications-presence-in-shell.md:47 | F-41 | F-41 已报铃铛类别与互斥反例缺口；AC#1 仅补 244 类别，243/245/248 类别与 AC#3 互斥反例仍缺 |

### 2.3 旧评审条目的状态更新（旧评审报过，现已修复/部分修复）

| 新评审位置 | 旧条目 | 状态 |
| --- | --- | --- |
| rxdb-admin-template/requirements/decisions.md:112 | G-01 | G-01/Q1 的拍板诉求已部分解决：D-14 第 112 行记录八项方向按推荐确认（roadmap 第 14 行同步），残留 62 项待确认未建逐项清单落账 |
| rxdb-admin-template/requirements/epics/ADMIN-EPIC-007.md:26 | D-28 | D-28 的「改/标 Blocked」统一口径只落到 roadmap，三份 Epic 目标行（评审后新增）仍写「保持 Blocked」且与 D-23 矛盾；A-11 待确认仍悬置（部分修复） |
| rxdb-admin-template/requirements/roadmap.md:141 | G-25 | G-25 报的三处「协作包保持现状」只改了第 10 行，第 141 行与 future-requirements.md 第 86 行仍旧口径，同一文档两处说法相反（部分修复，残留两处） |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-225-fullstack-acceptance-base-evidence-continuity.md:61 | A-03 | AC#2 已按 A-03 建议改为三步（两次运行间改权限/加回审核阶段），可销账 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-226-tech-validation-platform-gap-stories.md:66 | A-17/A-20 | V7 已拆独立 AC#6 且 250 处置矛盾消解，但 V8+V9 仍合并一条 AC（部分修复）；另 F-37 主场景已闭合 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-228-terminology-switch-e2e-migration.md:10 | A-31 | A-31 指 dependsOn 只有 225/227，现为 [225,227,229,230,237,238,249]，与交付阶段一致，已修复 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-229-explicit-push.md:139 | A-39 | 已按 A-39 建议改在 250 独占段内拆分并挡其他标签页保存、续做不再自动上传，可销账 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-230-explicit-pull-visible.md:10 | G-24/A-10/E-02/A-19/B-41 | 230/249/266 dependsOn 已含 226、226 capabilities 已补全六项、236 已补 234/239；仅 E-02 建议的 249→250 边仍未采纳 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-232-needs-attention-divergence-uncertain-session.md:10 | B-20 | 231 已入 dependsOn、类型表已补 248/254 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-233-permission-change-feedback.md:10 | G-24 | 状态变化：G-24 批量修复已落到 237/248/256/268，但 233 漏补 226（G-24 原名单本不含 233），属同类残留 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-234-device-only-content-protection.md:28 | B-28 | 已按 B-28 建议区分「仅在此设备」（分支状态词）与「只存在于此设备」（修改标识），可销账 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-235-after-merge-local-landing.md:10 | B-40 | 229/231/234 三项均已补入且不成环 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-238-team-space-entity-pages.md:10 | C-02 | 226 已入 dependsOn 并写明 V1 不通过时暂停开工 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-240-first-use-guidance-empty-states.md:98 | C-26 | 240 已改读 244 的只读函数且 AC#1 补入已达上限情形，口径统一 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-241-role-presets-member-management.md:40 | C-30 | 两条服务端约束已写入 In Scope/AC#5/技术笔记并同步 D-18，C-31 已在背景显式标待确认 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-243-space-settings-protection-stages.md:123 | D-02 | 已补「恰好等于所需人数」分支，单人空间举例矛盾消除，可销账 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-244-self-serve-team-space-lifecycle.md:10 | D-08 | 部分修复：233 已补，234 仍未登记 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-244-self-serve-team-space-lifecycle.md:35 | D-13 | 空间标识已改服务端函数分配、带标识即拒绝，D-13 的存在性泄露问题已修复可销账 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-244-self-serve-team-space-lifecycle.md:112 | D-14 | 向导两档与重名规则均已写明，D-14 已修复 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-245-role-based-invite-landing-card.md:94 | D-17 | 邀请链接落点已统一为 /s、现状段承认 237 改动，两故事不再矛盾 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-245-role-based-invite-landing-card.md:100 | D-18 | 默认角色已复用 protectionOf()，但 dependsOn 仍缺 243（部分修复） |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-251-upgrade-existing-tasks-ledger-pending.md:10 | E-19 | E-19 建议补 250/229/232，现 232 已补入、250 与 229 仍缺，部分修复 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-252-offline-start.md:10 | E-27 | 230 已补入 dependsOn |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-252-offline-start.md:65 | E-30 | AC#7 第三种情形已补「仍然退出」步骤，与 234 AC#2 口径一致 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-253-branch-management.md:10 | E-32 | 部分修复：232/242/256 已补，229 与 235 仍未登记 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-254-team-branches-transfer.md:37 | E-40 | 「全部成员」筛选已补已被接替的分支（E-40 第(5)点闭环） |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-256-update-branch-local-or-unreviewed.md:74 | F-05 F-06 | F-05 的已接替分支服务端拒绝负例已入 AC#3，「更新前的历史」改由 256 自己交付，两条均已修复 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-260-worktree-parallel-editing-management.md:76 | F-21 F-22 F-23 | 被持有分支归档/删除停用、移除拦截、改名/上限/重建失败、范围矛盾均已落 AC，仅 F-22⑦（AC#6 改名+移除未拆）残留 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-261-direct-push-to-main.md:10 | F-29 | 部分修复：226 已补，249/250/232 仍缺、AC#6 过渡未标注 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-263-single-screen-review-merge-checklist.md:113 | F-35/F-38 | 清单项与顺序、视口口径、AC#7 预期已补，AC#3/#4 口径已修；残留 F-38① AC#3 前置仍未改「没有任何合格审核者」 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-264-keep-approvals-on-clean-advance.md:88 | F-39 F-40 | F-39 的比较口径与批准基准列已落、F-40 开关开/关入 AC#1；AC#4 五场景未拆、安全评审登记未进 AC，部分修复 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-267-migrate-local-data-into-personal-space.md:25 | F-47 | 五点均已落笔（背景口径、只读实现、dropStorage 缺口处置等），可销账 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-267-migrate-local-data-into-personal-space.md:73 | F-46 | 部分修复：AC#2 同标识与「不需要」后果已补，大批量导入后推送上云的 AC 仍未立 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-267-migrate-local-data-into-personal-space.md:80 | F-48 | AC#9 已改为 002/003/101/102 + 222，001/004 只留需求门禁 |
| rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-268-backup-restore-cloud-reconcile.md:10 | F-50 | F-50 指 dependsOn 缺 226 且 AC#1 无条件导出，现 226 已补、AC#1 前置仍未写「226 V9 通过」，部分修复 |

### 附注

- 比对过程中有一行（ADMIN-US-228:25「现状盘点数字不符」）被比对 agent 误计入 NEW，实为新评审内已 REFUTED 的条目（实测 messages.ts 共 563 键、九项计数逐一吻合），已剔除，不计入新增。
