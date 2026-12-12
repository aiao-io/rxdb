# Admin 混合写入方案评审：7de412c9

评审日期：2026-12-12　｜　对比：`447451e2c5` → `7de412c90e4414ebcc9d7827c2cb2ad66d9b2486`

**结论：按实体划分写入通道值得做，但不建议照附录直接实施。** 先修订安装和权限迁移的两个阻断项。订单开工前还要明确：一张订单里只有部分明细被接受，用户看到什么、怎样恢复？

本次提交只改了需求文档。以下是对 [D-36](rxdb-admin-template/requirements/decisions.md#L387)、[C14](rxdb-admin-template/requirements/collaboration-contract.md#L674)、[实施计划](rxdb-admin-template/requirements/plans/mixed-write-tasks.md) 和 ADMIN-US-279～284 的设计评审，不代表新功能已经上线或问题已在真栈复现。P0 阻断对应方案落地，P1 应写入对应故事的验收标准。

## P0：部署与权限

### 1. 279 的拒写触发器保护不了 281 的整套安装过程

[281 AC#6](rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-281-mixed-install-set.md#L59) 只检查成员和主干写入。但 [01 的末尾](docker/sql/01-rxdb-system-tables.sql#L254) 除了给 `anon`、`authenticated` 整库授权，还会关闭 `rxdb_change`、`rxdb_branch`、`rxdb_backend` 的行级安全（RLS）。279 只覆盖 `admin_*` 视图。已有混合库误跑 01 后，分区日志元数据和远端身份表就不能再依靠原来的权限隔离。另一处缺口是旧 Admin 库首次补装：故事依赖 279，不等于目标库已实际安装 279。

**建议改 281 AC#1、#5、#6。** 按 [D-31](rxdb-admin-template/requirements/decisions.md#L337) 的首发边界，优先只允许空库初始化；已有平台对象走增量升级，遇到仅有 Admin 的旧库或半装状态就停止并报告，不自动跑 01。若确实需要保留旧库原地补装，单列迁移路径，先核验 279 已生效。初始化时把 01、02、04、生产权限脚本放在同一事务，全部核对通过前不开放流量。不要把重跑产品迁移当成恢复平台 RLS 的办法，恢复它的是[生产权限脚本](docker/sql/production/rxdb-change-grants.sql#L41)。

**验收：** 覆盖空库、仅 Admin、已混合、安装中断四种起点。注入平台脚本失败，确认不会提交临时授权。隔离栈误跑 01 时，核对必须逐表指出 RLS 与权限偏差；恢复后用访客、非成员复验工作台日志不可读、远端身份不可改，并比对误操作前后的数据，不能只看结构恢复。

### 2. 280 只追加新迁移，下一次全量重跑会暂时恢复旧读权限

[280](rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-280-read-policy-matches-grants.md#L34) 计划新增迁移收紧邮箱校验。但 [迁移执行器](rxdb-admin-template/packages/collaboration/src/server/migrate.ts#L40) 逐文件执行，每个文件自行提交。旧迁移会重新定义 [can_read](rxdb-admin-template/supabase/migrations/202611160001_collaboration.sql#L32)、[can_manage 和 can_read_topic](rxdb-admin-template/supabase/migrations/202611170004_supabase_native.sql#L30)。只在最后覆盖，重跑期间会短暂回到宽松规则；中途失败则可能停在旧规则。比较两次跑完的结构发现不了这个问题。

**建议改 280 AC#7。** 让旧定义在重跑时不再覆盖加固版本，新迁移负责升级已有库；同时审查直接读取成员表的视图和函数。仓库处理 [admin_audit 旧策略](rxdb-admin-template/supabase/migrations/202611160001_collaboration.sql#L52) 已有先例。不要简单在 `applyMigrations()` 外再包一层事务，文件内已有 `COMMIT`。

**验收：** 已加固的库再跑迁移，在旧定义所在文件提交后暂停，并模拟后续失败。用第二条连接确认未验证成员始终读不到主干、邀请和私有频道；已验证成员原有权限不变。

## P1：商品与访客

### 3. 商品标识在主干和投影里有两种相等规则

[主干主键](rxdb-admin-template/supabase/migrations/202611170001_commit_store.sql#L51) 是工作台内的 `text`，而[原型](rxdb-admin-template/requirements/plans/mixed-write-tasks.md#L237) 接受大小写 UUID，用原文查重、转 `uuid` 写投影、再用 `id::text` 和原文匹配删除。大小写不同的两个文本可落到同一投影；大写 ID 删除时也可能留下公开行。跨工作台先查询再写入，还不能保证两个并发事务只成功一个。

**建议改 [282 AC#5、#7](rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-282-catalog-via-pr-public-projection.md#L56)。** 商品只接受规范小写 UUID，投影增删都按 UUID 比较；在 `shared_records` 对 `CatalogItem` 增加跨工作台唯一约束（部分唯一索引），内部商品也占用该 ID。迁移先检查存量冲突，失败时报告，不静默改写历史标识。增加大小写变体、删除后无残留、两个工作台并发合并同一 ID 的用例；失败方的主干头、投影和日志都不能变化。

### 4. 从未公开、已经下架、只改成本价，要分开验收

[282 AC#9、#12](rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-282-catalog-via-pr-public-projection.md#L60) 和 [283 AC#3、#4](rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-283-visitor-public-catalog-page.md#L54) 合起来，不能承诺下架后连历史痕迹都消失。[分区删除日志](docker/sql/02-rxdb-sync-functions.sql#L220) 保留 ID，供旧副本移除记录；离线访客仍持有上次公开的内容。另一个遗漏是公开商品只改成本价：[原型无条件更新](rxdb-admin-template/requirements/plans/mixed-write-tasks.md#L261) 会触发[时间戳及同步触发器](docker/sql/02-rxdb-sync-functions.sql#L1142)，可能把一次内部改动变成公开更新通知。

| 场景 | 建议替换或追加的验收条件 |
| --- | --- |
| 从未公开 | 投影、快照、公开日志和通知均无该 ID；成本价永不对外。 |
| 公开转内部或删除 | 服务端立即撤下，允许保留原公开 ID 的移除事件；离线只显示带同步时间的旧快照，下次成功同步后移除，之后再离线也不出现。两种撤下原因对访客不可区分。 |
| 公开商品只改成本价 | 仅公开字段实际变化才更新投影。售价、名称、分类均不变时，投影时间戳、公开日志和通知都不变。 |

## P1：订单直写

### 5. 换号保护少了删除和自动重试

[284 AC#5](rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-284-direct-write-orders.md#L60) 验了换号后重新开库以及新增、修改，没验已经开始的推送。[适配器](packages/rxdb-adapter-supabase/src/supabase.merge-changes.ts#L164) 删除只提交 ID，[删除策略](rxdb-admin-template/requirements/plans/mixed-write-tasks.md#L204) 只查 `edit`。若 A、B 都有编辑权，`updatedBy` 无法证明一条删除是由谁排队的。平台已有身份核对，但[回执落库前的复核](packages/rxdb-plugin-sync/src/SyncManager.ts#L750) 无法撤回服务端已提交的删除。

**建议：** 在产品侧将直写请求绑定到建库身份，在实际取令牌及每次重试时校验主体，换人就终止旧请求；同一账号刷新令牌仍放行。不要用“只能删除自己最后修改的行”替代，这会破坏协作权限。验收时分别在发请求前、网络失败待重试时换号，覆盖订单、订单项和级联删除；断言没有以 B 身份发送 A 的删除，A 的未确认操作可核对。若现有共享客户端做不到，先评审客户端装配约束。

### 6. 推送按记录给回执，订单不能只显示整单成功或失败

[C14](rxdb-admin-template/requirements/collaboration-contract.md#L697) 只列未保存、未推送、已生效三态。实际同步开启了[逐实体回执](packages/rxdb-adapter-supabase/src/RxDBAdapterSupabase.ts#L1032)；按 [US-218 AC#8～15](requirements/stories/adapter/US-218-supabase-rls-push-integrity.md#L128)，同批可部分成功，被拒记录会对齐远端且不会自动重推。订单头成功、一条明细失败时，待推数归零不等于整单生效。降权前尚未发送的草稿和已被服务端拒绝的修改也不能许诺同样的恢复行为。

**建议改 [284 AC#6～11](rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-284-direct-write-orders.md#L61)。** 首版沿用逐条生效，页面按订单汇总已接受、被拒及原因、结果待确认；被拒后允许核对并重新编辑。若业务要求整单原子性，暂停 284，先重审写入协议。父子同工作台也应由数据库保证：父表为 `(teamId, appId, id)` 建唯一键，子表用同工作台的复合外键并级联删除，禁止原地改工作台归属。

**验收：** 同批一条明细被拒、提交成功但回执丢失后重试、推送中途降权、跨工作台引用均有确定结果；另一设备拉取后与服务端一致。AC#9 还需固定并发改价的具体胜出或冲突规则，不能只断言“两端最终相同”。

## P1：回归与迁移成本

### 7. 安装集漏了服务端集成测试，重复登记同步还会重写旧日志

[281 的实现清单](rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-281-mixed-install-set.md#L84) 覆盖部署、开发和全栈 E2E，但当前有 11 个服务端集成测试文件直接调用 `applyMigrations()`。例如 [submit 集成测试](rxdb-admin-template/packages/collaboration/src/server/submit.integration.spec.ts#L146) 装完 Realtime 就跑产品迁移，后续 282、284 调 `rxdb_enable_sync_for_table` 时缺少前置函数。280 也要让读面夹具具备[邮箱验证列和用户数据](rxdb-admin-template/packages/collaboration/src/server/caller-grants.integration.spec.ts#L158)。

另一个容易漏掉的写入是[重复登记分区表](docker/sql/02-rxdb-sync-functions.sql#L1105)：函数会更新登记时间，并对该实体已有日志执行整批 `UPDATE`。[日志更新触发器](docker/sql/01-rxdb-system-tables.sql#L227) 还会改时间戳。即使投影按差集修复，单看“没有新增日志”也测不出历史行被重写。

**建议改 281 AC#8、282 AC#10。** 部署、开发、服务端集成测试和 E2E 共用产品侧安装清单，明确区分首次安装与重复执行。映射、分区列及触发器均符合预期时跳过登记，发现偏差就报告或走显式修复。用有历史数据的库连跑两次，比较登记表、已有日志的内容和时间戳、投影及通知数。把“命令服务每次启动都迁移”改准：[浏览器测试服务](rxdb-admin-template/packages/collaboration/scripts/browser-server.mjs#L206) 会执行，正式部署是[独立 CLI 步骤](rxdb-admin-template/packages/collaboration/src/server/bootstrap.ts#L14)。

### 8. 未验证邮箱的页面预期与现有登录门冲突

[280 AC#6](rxdb-admin-template/requirements/stories/collaboration/ADMIN-US-280-read-policy-matches-grants.md#L55) 要求统一进入“还不是成员”。但 [Admin](rxdb-admin-template/packages/collaboration/src/client/session.ts#L325) 开启了 `requireConfirmedEmail`，[会话层](packages/rxdb-adapter-supabase/src/session/supabase-session.ts#L387) 在线确认失败会拒绝会话。登录后再由夹具撤回邮箱验证，不能代表首次登录或刷新重开。

**建议拆成两条：** 首次登录或重新确认身份失败，沿用登录和邮箱验证提示；仍持有效会话但服务端已不授予读取权，按无权处理并锁定本机副本。三端都断言工作台数据不展示、不可导出。不要为通过页面断言而放松认证策略。

## 建议落地顺序

1. 279、280 独立推进，先写误授权和迁移中断的失败用例。279 维持为 281 的前置；280 不必阻塞开发，但开放新读路径前应验证读取口径一致。
2. 281 先交付一套可复用的安装与核对流程，再并行推进 282 和 284；283 依赖 282。保留商品仅经 PR、订单独立库、访客只读库，不恢复父提交的双应用同库方案，不新增通用发布框架。
3. 产品负责人确认历史公开数据的撤下边界及订单部分成功语义。按 [D-36 的签字约定](rxdb-admin-template/requirements/decisions.md#L400) 和 [Epic 011 的独立安全评审要求](rxdb-admin-template/requirements/epics/ADMIN-EPIC-011.md#L21) 执行，本文件不替代签字或正式安全评审。

**本次验证：** `pnpm nx run-many -p rxdb-admin-template -t requirements-check requirements-test --parallel=1 --skipNxCache` 两项通过。未启动 Supabase 或运行三端 E2E；[原型验证记录](rxdb-admin-template/requirements/plans/mixed-write-verification.md#L21) 明确临时脚本未入库，以上新增场景均为建议验收项。
