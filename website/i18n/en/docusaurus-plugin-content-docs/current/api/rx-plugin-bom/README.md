# rx-plugin-bom

BOM（物料清单）领域插件，提供修订、生效域、数量展开、成本卷算、变更与 ERP/MRP 集成。

## 能力

- **实体**：`BomItem`（`item`，主数据）/ `BomItemRevision`（`item_revision`，修订）/
  `BomHeader`（`bom_header`，挂修订、`draft`/`released`）/ `BomLine`（`bom_line`，逻辑行）/
  `BomLineOccurrence`（`bom_line_occurrence`，行发生项）。同一子件可挂多条逻辑行（多重图），
  同一逻辑行按日期 × 序列 × 批次的有效域交集排他，日期区间为半开 `[effectiveFrom, effectiveTo)`。
- **存储层触发器**（SQLite 家族与 PGlite 各一份，插件经 `adapter:local` 注入自动下发）：
  - 结构归属列创建后不可改（修订→物料、头→修订/类型/组织、行→头、发生项→行）；
  - 已发布修订除 `draft → released` 状态转移外不可改，发布要求 `effective_from` 非空；
  - 已发布头成员经 ECN 协议修改，发布、改期与取消均检查运行投影。
- **十进制值合同**（US-511 存储段）：全部十进制列（用量、损耗、阶梯边界、换算率、概率与等效量、
  分摊比例、联产份额、工时、费率、价格）以规范十进制串存取（≤ 34 位有效数字、无指数、无前导零、
  无尾随零）。仓储、整批导入与历史装载三个入口按同一张列 → 域表规范化并校验（指数写法的指数绝对值
  ≤ 6144；阶梯边界 15 位；概率 / 分摊比例 / 联产份额 `[0, 1]` 且至多 9 位小数；良率制损耗 `[0, 1)`），
  违约抛 `BomDecimalFormatError` 点名列与域；存储层格式与域触发器同口径兜底直连 SQL。
- **解析与计算**：`resolve` / `expandBom` / `whereUsed` / `explodeBom` 共用显式解析上下文；
  配置条件、序列与批次均进入 manifest。缺配置、配置冲突明确报错；多序列候选标记未解析。
- **配置与扩展属性**：特征、选项、布尔条件与依赖约束；三层 `ext` 按 `attr_def` 校验，
  属性查询按声明类型比较，缺字段与 null 等价。
- **导出与导入**：`exportBom` 在一个快照中读取展开结果与涉及的主数据，拒绝截断与未解析结构；
  `importBomDraft` 接受带 `kind` / `source_ref` 的记录数组，或导出的完整载荷。
  导入逐行报告诊断，任何失败整批回滚；成功头保持草稿，调用方显式发布。
- **实例追溯**：`BomInstanceNode` 保存一次安装的实际修订、序列/批次、父实例、来源与装拆区间。
  `expandInstance` / `whereUsedInstance` 查询实际事实与完整祖先路径；不随主数据改版重新解析。
  序列化物料必填序列号，同一序列号的安装区间不得重叠；换父/重装先截止旧区间再新增记录。
  来源发生项被引用后禁止删除，ECN 撤回/取消同样受保护。

## 使用

宿主在连接前注册对应适配器，并把适配器侧的 `BomRepository` 映射到 SQLite 的 `SqliteRepository` 或 PGlite 的 `PGliteRepository`（适配器 `options.repositories`）。漏注册时插件在 `connect()` 的安装期即报 `BomBackendCapabilityError` 并给出应注册的写法，不拖到首次读写。下列配置与宿主装配配合使用；完整装配见 [Angular 消费页](https://github.com/aiao-io/rx/blob/a71c7682714ba63224e30019d6ac06592bc9368e/apps/dev-rx-angular/src/app/pages/bom-view.ts)。

```typescript
import { RxDB, SyncType } from '@aiao/rx';
import { BOM_ENTITIES, rxDBPluginBom } from '@aiao/rx-plugin-bom';

const rxdb = new RxDB({
  dbName: 'bom-app',
  entities: [...BOM_ENTITIES],
  sync: `{ local: { adapter: 'wa-sqlite' }, type: SyncType.None }`
});
rxdb.use(rxDBPluginBom);
await rxdb.connect('wa-sqlite');

const context = {
  bomType: 'ebom' as const,
  orgId: 'factory-a',
  asOfDate: new Date('2026-10-16T00:00:00.000Z'),
  unit: 137,
  configSelection: `{ color: ['red'] }`
};
const payload = await rxdb.bom.exportBom(context, { parentItemId: rootItemId });
const imported = await rxdb.bom.importBomDraft(records);

const actual = await rxdb.bom.expandInstance(rootInstanceId, {
  asOfDate: new Date('2026-10-17T00:00:00.000Z')
});
const trace = await rxdb.bom.whereUsedInstance({ lotCode: 'PACK-LOT-A' });
```

实例查询省略 `asOfDate` 时返回历史；指定时点按半开装拆区间筛选，根可无来源，子节点必须有来源。
实例与主数据分表，查询模块随实例 API 调用加载；`maxDepth` / `maxNodes` 触顶会显式标记 `truncated`。

后端支持：`wa-sqlite` / `sqlite` / `sqlite-wasm` / `sqliteai` / `sqlite-tauri` / `sqlite-electron` /
`pglite`。其余后端在插件安装期显式报 `BomBackendCapabilityError`，不做静默降级。

## 前置

- SQLite 宿主 ≥ 3.47.0（触发器的 `RAISE` 表达式，US-030 AC#7），不满足在 `connect()` 即失败；
- 实体声明了区间排他等存储约束（US-030 阶段 C），`init()` 会做只读漂移比对。

## 联产品与固定份额

头父件仍是第一主产物，`flowDirection: 'produce'` 的行表示其他主产物。头与produce行分别声明 `jointCostShare`：规范十进制字符串、范围 `[0, 1]`、最多9位小数。发布与ECN转换后的每个日期切片必须精确合计为1，草稿可暂时不完整，不自动归一化。

produce行必须精确引用已发布的非phantom输出修订，数量大于0；首个合同只支持比例产出。联产品按合格主产量 `L / baseQty` 缩放，损耗增加投入，不额外制造联产品。副产品沿用原抵减规则，废料不计不抵，produce物料的 `creditPrice` 不参与抵减。

过程净成本先算材料、加工、制费与副产抵减，再按固定份额分配。金额使用整批共同34位量子half-even，稳定排序最后一个正份额输出接尾差；零份额恒为0。`root.batchCost` / `unitCost` 是第一主产物分配后的成本，`root.jointCost` 提供过程净成本与全部输出明细。旧单产结果不增加空joint字段。

下游使用联产品成本时，必须显式设置 `jointCostSources[输出修订ID] = 生产头ID`，即使只有一个候选也不自动选择；不会回退到该物料单价或回写物料价格。来源缺失、组织/类型不匹配、派生生产头成本环均明确拒绝。实际选择进入 `jointManifest.sources`。

```typescript
const cost = await rxdb.bom.rollupCost(
  {
    bomType: 'ebom',
    orgId: 'factory-a',
    asOfDate: new Date('2099-01-02T00:00:00Z'),
    currency: 'CNY',
    rateDate: new Date('2099-01-02T00:00:00Z'),
    jointCostSources: `{ [outputRevisionId]: producerHeaderId }`
  },
  `{ parentRevisionId: consumerRevisionId }`
);
```

`produce` 不进入原consume结构判环；成本依赖另按生产头检测环。已发布头的份额不可原地修改，改变第一主产物份额需要新父修订与头，ECN不获得修改头字段的特权。

## 联产导出v2与发布依赖

`EXPORT_CONTRACT_VERSION` 仍是 `1`，旧单产导出的字段、列宽和默认导入语义不变。仅联产数据使用v2：头与发生项位置数组的末列追加 `jointCostShare`；输出物料和已发布修订移到独立 `dependencies.items` / `dependencies.revisions`，不重复出现在待创建主数据中。

目标库须先具备自然键、所属物料、发布状态、单位和修订身份相符的输出依赖，再调用 `importBomDraft(payload)`。依赖缺失或不匹配会逐条诊断并整批零残留；依赖本身从不被导入修改。导入不会发布任何主数据，也不借历史装载绕过追溯限制。成功后新生产修订与头仍是草稿，由调用方明确发布。v1不能承载produce，未知版本明确拒绝。

演示用 `@aiao/rx-plugin-bom/testing` 的 `loadCoproductDataset` 可显式追加固定联产样本：净成本220，两个主产物分配132/88，下游消耗10kg得到17.6。有扩展属性字典的库由调用方显式传入 `{ itemExt: { rohs: 'yes' } }`，四个演示物料仍经真实字典校验，缺失/非法属性照常拒绝。独立BOM应用成本页通过“装载联产演示”按需接入，显式满足SC-100字典的必填rohs，原默认种子不增加记录。

## 既有库升级

应用迁移需给 `bom_header` 与 `bom_line_occurrence` 增加可空字符串列 `jointCostShare`，旧数据保持NULL；发生项原enum CHECK也需允许produce。SQLite修改旧CHECK需要走既有表重建迁移，保留数据、外键、索引及其他约束；PGlite需更新对应CHECK。仅新增两列不足以让旧enum接受produce，插件不会以删除旧数据代替迁移。

表结构迁移完成后，插件重新连接会替换受影响的SQLite发生项协议与ECN触发器，PGlite会替换对应函数；不能把旧版本守卫因 `IF NOT EXISTS` 留在库里。触发器升级回归与表结构迁移是两项不同验证，不把前者通过当作后者已自动执行。

## 三框架共享视图

`watchView(input)` 通过现有查询任务自动跟踪ECN、修订、phantom、换算与显示字段；结构、数量、物料编码在同一读事务中生成。上下文、目标、计划量、预算和公式参数全部参与身份，数据库由参数明确传入。

```typescript
import { createBomView } from '@aiao/rx-plugin-bom';

const view = createBomView(rxdb, {
  context: { bomType: 'ebom', orgId: 'factory-a', asOfDate: new Date('2099-01-01T00:00:00Z') },
  target: { parentItemId: rootItemId },
  plannedQty: `{ value: '1', uom: 'pcs' }`
});
const subscription = view.state$.subscribe(state => render(state));
try {
  view.toggle([occurrenceId]);
  await view.loadOccurrence(draftOccurrenceId);
  await view.saveOccurrence({ qty: '3', componentScrap: '0.1', operationSeq: 20 });
  await view.calculate();
} finally {
  subscription.unsubscribe();
  view.destroy();
}
```

示例中的 `rootItemId` 属于已发布结构，`draftOccurrenceId` 位于草稿头，且其头路线包含工序20。编辑目标可以独立于当前浏览树加载。

`state.phase` 为idle/loading/empty/success/error，后台刷新保留旧节点并设refreshing。完整发生项路径是稳定key；相同物料的多重边和共享装配分别展开，不合并数量。候选显示物料编码，备选/manual/序列/批次未解析与截断可浏览，完整数量、成本和导出明确拒绝。空结构的数量拒绝仍通过quantityError保留。

最后订阅释放会停止查询，可再次订阅；destroy幂等且永久终止handle。切换输入隔离迟到结果，无效评估日进入可恢复错误状态。换目标（父件或父修订变化）时展开状态与行编辑器回到初态，在途的加载 / 保存结果不再回填（保存照常落库）；同一目标只改参数时两者保留。加载发生项会等在途保存落定后再读。连续写入触发的刷新合并为至多一次在途读取加一次尾随重读。数据库连接与销毁由创建数据库的宿主管理。

发生项编辑独立于已发布树。草稿头可编辑用量、组件损耗、工序与生效区间；已发布头下的draft ECN新发生项可编辑协议允许的用量、损耗与工序，生效区间仍由ECN派生，直接改日期会被仓储拒绝。已发布既有行只读，保存沿既有ECN协议处理，错误保留code/payload/message。表单日期为UTC，保留毫秒。

共享绑定通过 `commands.calculate()` 重读完整输入并拒绝数量错误、候选或截断。原 `explodeBom` 继续返回带manifest的部分结果，直接调用时须检查其未解析与截断信息；成本卷算与导出仍使用核心API的完整消费校验。

三个框架包均导出 `useBomView`、`BomTree`、`BomLineEditor` 与 `BomViewBinding`，组件统一接收 `{state, commands}`：Angular的state为signal，React为普通快照，Vue为只读shallowRef。生命周期由各框架卸载钩子释放。使用方法见各包README；开发应用的“BOM 编辑与展开”导航进入 `/bom-view`，共用同一fixture和浏览器验收。

| 绑定                                            | 状态读取                                                                   | 输入更新                                                                                                                      | 订阅释放                                |
| ----------------------------------------------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| [Angular](/api/rx-plugin-bom-angular/README.md) | `Signal<BomViewState>`，模板/脚本读取 `state()`                            | 注入上下文创建；input 传 `Signal` 时内容变化自动同步（普通值只在创建时读取一次），也可调用 `commands.setInput`                | `DestroyRef`                            |
| [React](/api/rx-plugin-bom-react/README.md)     | 普通 `BomViewState` 快照                                                   | 每次渲染按内容比较完整input，变化自动同步；也提供相同命令                                                                     | `useLayoutEffect`清理，db变化重建handle |
| [Vue](/api/rx-plugin-bom-vue/README.md)         | `Readonly<ShallowRef<BomViewState>>`，脚本读取 `state.value`，模板自动解包 | setup/effectScope创建；input 传 ref / getter / 响应式对象时内容变化自动同步（普通对象只读一次），也可调用 `commands.setInput` | `onScopeDispose`                        |

六个命令在三端相同：`setInput`、`refresh`、`toggle`、`loadOccurrence`、`saveOccurrence`、`calculate`。绑定释放共享handle与订阅，数据库资源仍由宿主管理。Angular/Vue绑定更换数据库时重建其组件或作用域。

包体积通过 `pnpm nx run @aiao/source:audit-bom-bundle` 复测：报告区分静态依赖和完整动态可达分块，外部peer单独列出；成本、数量、ECN差异/影响与导入导出在实际调用时加载，公开返回值与错误合同保持。

## 扩展属性热字段与显式迁移

`ext` 继续保存 JSON 文本，业务仍调用 `db.bom.filterByAttr(scope, filters)`。应用按库选择热字段，声明在构造时深快照；同一个 `BomItem` 类可供不同数据库选择不同热键。声明不修改类的全局元数据，也不增加可写属性或日志字段。

```typescript
import { RxDB, SyncType } from '@aiao/rx';
import { BOM_ENTITIES, createBomExtStorage, createBomExtStorageMigration, rxDBPluginBom } from '@aiao/rx-plugin-bom';

const entityStorage = createBomExtStorage({
  hotFields: [
    { scope: 'item', code: 'rohs_status', dataType: 'string' },
    { scope: 'bom_header', code: 'lead_days', dataType: 'number' },
    `{ scope: 'bom_line_occurrence', code: 'active', dataType: 'boolean' }`
  ],
  gin: true
});
const backend = 'wa-sqlite';
const db = new RxDB({
  dbName: 'manufacturing',
  entities: [...BOM_ENTITIES],
  sync: { type: SyncType.None, local: { adapter: backend } },
  entityStorage,
  migrations: [createBomExtStorageMigration('023-hot-fields', 'sqlite', entityStorage)]
});
db.use(rxDBPluginBom);
```

适配器照常注册并连接。PGlite 使用 `'postgres'` 迁移方言；`gin: true` 仅声明 PostgreSQL 的 `jsonb_ops` 文档表达式索引，SQLite 不安装 GIN。默认不启用 GIN。热字段必须与对应作用域的 `attr_def.dataType` 一致；不兼容的字典改型拒绝保存。

热查询按“同键生成列、PG GIN 非日期等值、原 JSON 提取”的顺序选择。SQLite 生成 VIRTUAL 列并建立 B-tree，PGlite 生成 STORED 列。字符串、有限数值与布尔值不互转；缺键、JSON null、SQL NULL 保持缺值语义。日期仍按原时点语义过滤，本版本明确拒绝日期生成列。

既有持久库必须显式迁移。迁移先按主键分页扫描原 JSON 对象及待补热键的类型，坏值通过 `BomExtAttrError` 点名表、行和键，整批回滚且迁移水位不推进；审计通过后创建派生列和索引，原 `ext` 字节不改写、不需要业务回填。扫描和索引构建仍有成本，应在目标库独立测量。新库由正常建表路径直接安装声明；既有库在同一版本首次引入 BOM 实体时，迁移跳过尚未建表的作用域，由缺表补建按声明直接建出生成列与索引。

迁移只补目录中缺失的托管列与索引：增加热字段时以新的迁移名传入新的声明全集即可，已执行的旧迁移保持不变。托管对象名内嵌声明定义哈希，同名即视为同一声明；其实际定义仍由同一次连接紧随迁移的漂移检查核对，被改形的同名对象以 `Changed definitions` 拒绝连接，不会被静默接受。

连接只核对目录，不自动修复缺失、多余或变形的生成列/高级索引。改定义或删除旧声明时，应在新的用户迁移中显式移除旧托管对象，再安装新声明。不要复用已经执行的迁移名。`gc_` / `sx_` 是托管对象的保留前缀：库里未声明的同前缀生成列或索引（包括用户自建的存量对象）按多余拒绝连接，报错会点名前缀，需在迁移中改名、删除或补上声明。当前引擎不执行 `down()`，本 helper 的回退应写成新的 `up` 迁移。生成列仅由原 `ext` 重算，不能直接写入，不进入公开过滤结果、实体、变更补丁、导入或导出合同。

## 物料可达性与判环

插件通过系统实体贡献登记内部 `BomReach`，原有 `entities: [...BOM_ENTITIES]` 配置无需增加新类型。每个组织/BOM类型内仅保存正长度的祖先→后代物料对，consume多重边共用可达对；不保存路径、用量、日期、修订或候选裁决，不进入用户导入/导出与变更日志。

拓扑增删改与可达性维护处于同一存储事务：插入补祖先×后代，删除只移除已无其他支持路径的对；方向切换先移除旧贡献，再加入新贡献。qty、损耗、工序、日期、phantom、ECN状态和实例安装等非拓扑变化不重写派生表，取消/撤回实际删除发生项时正常维护。内部实体采用system写权限，不提供业务CRUD门面。

首次连接的新库自动建空表；既有库由具名系统迁移 `0001-bom-reach` 原子回填，再启用维护与索引判环。既有库首次引入 BOM 实体时源表要到缺表补建才出现，迁移没有可回填的对，判环与维护在建表后由插件安装。后续连接校验完整性而不全表重建，缺失或多余可达对明确拒绝；迁移失败不会推进水位，旧物理备份恢复后走同一升级路径。

部分 BOM 实体配置必须依赖闭合：插件安装期按即将下发的触发器 DDL 与仓储写入校验核对实体依赖（关系与外键目标由核心在连接期校验），缺依赖时（如配了发生项却缺位号、工序拆分，或配了物料却缺 `BomAttrDef`）两后端在任何 DDL 之前点名拒绝，不把「表不存在」推迟到首次写入。依赖闭合的子集（如物料 + 扩展属性定义 + 修订 + 历史批次）照常读写；不含发生项的配置没有并集边，不启用图维护。

判环先点查可达对，再只取一条有界见证；保留128层硬限制和原错误code/payload/message、unionOnly语义。判环与可达维护只有闭包版一份实现，随全部实体触发器在同一事务里下发，任一语句失败整体回滚；已装定义与本次一致时重连跳过安装（SQLite 逐条比对 `sqlite_master` 原文与创建序，PG 比对存于 `bom` schema 注释的定义指纹）；升级、缺失或创建序漂移时整批先删后建，插件升级后旧触发器体不会残留。删除 consume 发生项（或把它改为非 consume / 换子件）要在128层内完成「已无其他支持路径」的否定证明，物料图深度超过128层时该写入以 `BomCycleError`（`depth_limit`）拒绝并整体回滚，这是硬限制。远端PostgreSQL的导出DDL同时覆盖INSERT/UPDATE/DELETE，要求Read Committed和作用域锁，部署不会提交调用方已有事务。远端DDL同时安装整条结构归属链的不可改守卫（修订→物料、头→修订/类型/组织、行→头、发生项→行），重组须新建归属记录；部署时锁定这四张源表，保证回填与守卫安装之间没有拓扑漂移。

主数据 `expandBom` / `whereUsed` 保留既有上下文过滤、排序与路径预算。`alternativeNo` 只裁决根修订的备选头（`resolveBom` / `expandBom` / `explodeBom` / `rollupCost` 同一口径）：根或子装配仍有多个已发布备选头时，展开标 `unresolved` 并列出候选、不下钻也不合并任一备选，数量 / 成本 / 导出拒绝；指定的编号在根修订上不存在时抛 `BomResolutionError`。`whereUsed` 向上反查，列出各备选下的全部使用路径。1万物料的实测p95由236.24ms降到7.60ms，收益来自最小childItemId索引；不将其归给闭包。读取剪枝以独立原型验证，未经额外收益证明不启用。20串菱形仅物化1810对，仍按10000条实际发生项路径截断，物料对不替代路径。

```bash
pnpm nx run rx-plugin-bom:test-reach
pnpm nx run rx-plugin-bom:test-pg
pnpm nx run benchmarks:benchmark-bom-reach-prototype
```

## Classes

| Class                                                                                      | Description                                                                                                                                                                                                                                                                                                                                                   |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [BomActivityRate](/api/rx-plugin-bom/classes/BomActivityRate.md)                           | 作业费率（`bom$activity_rate`，US-524 阶段 B）：按 `(work_center, activity_type, valid_from)` 取值，带币种与计费单位 `rate_uom`；同一作业类型的生效段以 valid_from 区分， 同 key 同日起始的两段即重叠（区间语义 [validFrom, 下一段 validFrom)，无显式 to 列）。                                                                                               |
| [BomActivityType](/api/rx-plugin-bom/classes/BomActivityType.md)                           | 作业类型（`bom$activity_type`，US-524 阶段 B）：工作中心内的作业种类， `(workCenterId, code)` 唯一；费率按 `(work_center, activity_type, valid_from)` 取值。                                                                                                                                                                                                  |
| [BomAttrDef](/api/rx-plugin-bom/classes/BomAttrDef.md)                                     | 扩展属性声明（`bom$attr_def`，US-519）：`(code, appliesTo)` 唯一（同一 code 可跨作用域， AC#6）；写入期按声明校验（枚举/必填/作用域）；过滤查询按 `data_type` 比较。                                                                                                                                                                                          |
| [BomBackendCapabilityError](/api/rx-plugin-bom/classes/BomBackendCapabilityError.md)       | 本地适配器没有可用的 BOM 存储后端（US-030 AC#6 的插件侧口径）。                                                                                                                                                                                                                                                                                               |
| [BomBackendConfigurationError](/api/rx-plugin-bom/classes/BomBackendConfigurationError.md) | 远程后端的隔离配置或存量图不满足安装前提。                                                                                                                                                                                                                                                                                                                    |
| [BomConfigChar](/api/rx-plugin-bom/classes/BomConfigChar.md)                               | 配置特征（`bom$config_char`，US-517）：`(orgId, code)` 唯一；`required` 特征未赋值时 配置不完整（AC#3）。                                                                                                                                                                                                                                                     |
| [BomConfigCharValue](/api/rx-plugin-bom/classes/BomConfigCharValue.md)                     | 配置选项值（`bom$config_char_value`，US-517）：`(charId, value)` 唯一。                                                                                                                                                                                                                                                                                       |
| [BomConfigCondition](/api/rx-plugin-bom/classes/BomConfigCondition.md)                     | 选择条件（`bom$config_condition`，US-517）：最小语法表达式文本 + 语法版本。 保存期解析校验（未知特征/值/语法错误点名）；持久化版本号（升级不改旧条件含义）。                                                                                                                                                                                                  |
| [BomConfigConstraint](/api/rx-plugin-bom/classes/BomConfigConstraint.md)                   | 依赖约束（`bom$config_constraint`，US-517）：`exclude` 互斥 / `require` 蕴含； 两侧各是一条选择条件；`(orgId, code)` 唯一；求值冲突点名约束与两侧条件（AC#2）。 `kind` 是枚举列：两后端建表即带列级 CHECK，直连 SQL 写入未知种类同样被拒（仓储入口另有校验）。                                                                                                |
| [BomConfigError](/api/rx-plugin-bom/classes/BomConfigError.md)                             | 配置违约（US-517）：保存期引用校验发现未知特征 / 值等。                                                                                                                                                                                                                                                                                                       |
| [BomConfigSyntaxError](/api/rx-plugin-bom/classes/BomConfigSyntaxError.md)                 | 选择条件语法错误（US-517 AC#5）：不合最小语法，点名行 / 列与原因。                                                                                                                                                                                                                                                                                            |
| [BomCostError](/api/rx-plugin-bom/classes/BomCostError.md)                                 | 卷算违约（缺成本、缺费率、币种不符、环、unresolved/truncated）。                                                                                                                                                                                                                                                                                              |
| [BomCycleError](/api/rx-plugin-bom/classes/BomCycleError.md)                               | 环违约（US-509）：写入期被存储层判环拒绝。                                                                                                                                                                                                                                                                                                                    |
| [BomDecimalFormatError](/api/rx-plugin-bom/classes/BomDecimalFormatError.md)               | 十进制值合同违约（US-511 AC#23）。                                                                                                                                                                                                                                                                                                                            |
| [BomEcn](/api/rx-plugin-bom/classes/BomEcn.md)                                             | 变更单（`bom$ecn`，US-515）：行发生项区间的唯一真相源。                                                                                                                                                                                                                                                                                                       |
| [BomError](/api/rx-plugin-bom/classes/BomError.md)                                         | BOM 插件错误基类。                                                                                                                                                                                                                                                                                                                                            |
| [BomExportRejectedError](/api/rx-plugin-bom/classes/BomExportRejectedError.md)             | 导出拒绝（截断 / 未解析结构、契约形状违约）。                                                                                                                                                                                                                                                                                                                 |
| [BomExtAttrError](/api/rx-plugin-bom/classes/BomExtAttrError.md)                           | 扩展属性违约（US-519）：非法 JSON、越界 / 枚举 / 必填 / 类型违约、非法过滤值。                                                                                                                                                                                                                                                                                |
| [BomHeader](/api/rx-plugin-bom/classes/BomHeader.md)                                       | BOM 头（`bom$bom_header`）：挂在**修订**上，没有独立的版本轴。                                                                                                                                                                                                                                                                                                |
| [BomHistoryBatch](/api/rx-plugin-bom/classes/BomHistoryBatch.md)                           | 历史装载批次（`bom$bom_history_batch`，US-508 历史装载通道）。                                                                                                                                                                                                                                                                                                |
| [BomImportContractError](/api/rx-plugin-bom/classes/BomImportContractError.md)             | 导入契约违约（结构校验 / 自然键构造失败）；消息点名记录下标与字段。                                                                                                                                                                                                                                                                                           |
| [BomInstanceError](/api/rx-plugin-bom/classes/BomInstanceError.md)                         | 实例安装事实、来源保护或实例查询的约束违约。                                                                                                                                                                                                                                                                                                                  |
| [BomInstanceNode](/api/rx-plugin-bom/classes/BomInstanceNode.md)                           | 实例的一次安装事实；实际修订与父子关系独立于主数据 BOM。                                                                                                                                                                                                                                                                                                      |
| [BomItem](/api/rx-plugin-bom/classes/BomItem.md)                                           | 物料主数据（`bom$item`）。                                                                                                                                                                                                                                                                                                                                    |
| [BomItemRevision](/api/rx-plugin-bom/classes/BomItemRevision.md)                           | 物料修订（`bom$item_revision`）。                                                                                                                                                                                                                                                                                                                             |
| [BomJointCostSourceError](/api/rx-plugin-bom/classes/BomJointCostSourceError.md)           | 联产来源没有显式裁决或选择与当前解析上下文不符。                                                                                                                                                                                                                                                                                                              |
| [BomLine](/api/rx-plugin-bom/classes/BomLine.md)                                           | 逻辑行（`bom$bom_line`）：「这条设计行是谁」。                                                                                                                                                                                                                                                                                                                |
| [BomLineDesignator](/api/rx-plugin-bom/classes/BomLineDesignator.md)                       | 位号（`bom$bom_line_designator`，US-507 阶段 C）：「这个位号装在哪条行发生项上」。                                                                                                                                                                                                                                                                            |
| [BomLineOccurrence](/api/rx-plugin-bom/classes/BomLineOccurrence.md)                       | 行发生项（`bom$bom_line_occurrence`）：「这条行在 `[effectiveFrom, effectiveTo)` 取哪组值」。                                                                                                                                                                                                                                                                 |
| [BomLineOperationSplit](/api/rx-plugin-bom/classes/BomLineOperationSplit.md)               | 投料分摊（`bom$bom_line_operation_split`，US-520）：一个发生项按比例分摊到多道工序； 分摊对象是工序损耗前的量（G'），各份额之和 = 1（发布转移校验）。                                                                                                                                                                                                         |
| [BomMap](/api/rx-plugin-bom/classes/BomMap.md)                                             | EBOM↔MBOM 行映射（`bom$bom_map`，US-516）：逻辑行 ↔ 逻辑行多对多，六态 `relation`； `added` 只能 source 为 NULL、`removed` 只能 target 为 NULL、其余四态两侧必填、不允许双 NULL （单行 CHECK 兜底）；路径级映射带 `sourceLinePath`（自 EBOM 根起的逻辑行 ID 序列，只作用于 那一条路径）；跟进基线存 `targetOccurrenceId` 与「到源行为止的解析步骤集合」JSON。 |
| [BomMapError](/api/rx-plugin-bom/classes/BomMapError.md)                                   | 映射保存违约。                                                                                                                                                                                                                                                                                                                                                |
| [BomMapScope](/api/rx-plugin-bom/classes/BomMapScope.md)                                   | EBOM↔MBOM 变换范围（`bom$bom_map_scope`，US-516）：一对根级头 `(ebom_root_header_id, mbom_root_header_id)`，两侧 org 相同、父件同一物料（修订可不同）； 每条映射属于一个变换范围。                                                                                                                                                                            |
| [BomPublishValidationError](/api/rx-plugin-bom/classes/BomPublishValidationError.md)       | 发布转移的聚合校验失败（US-507 AC#5）。                                                                                                                                                                                                                                                                                                                       |
| [BomQuantityError](/api/rx-plugin-bom/classes/BomQuantityError.md)                         | 数量语义违约（US-511）：缺换算率 / 量纲不兼容、阶梯越界、公式错误、除零、负结果等， 一律整次拒绝，不跳过该行、不部分产出。                                                                                                                                                                                                                                    |
| [BomRepository](/api/rx-plugin-bom/classes/BomRepository.md)                               | 执行 BOM 写入校验与领域查询的共享仓储。                                                                                                                                                                                                                                                                                                                       |
| [BomResolutionError](/api/rx-plugin-bom/classes/BomResolutionError.md)                     | 解析 API 违约（缺 `as_of_date`、父修订未发布等）。                                                                                                                                                                                                                                                                                                            |
| [BomRouting](/api/rx-plugin-bom/classes/BomRouting.md)                                     | 工艺路线（`bom$routing`，US-524 阶段 A）：唯一键与 BOM 头逐列对齐 `(parentRevisionId, bomType, orgId, alternativeNo)`；`validFrom` / `disabledAt` 路线级生效。                                                                                                                                                                                                |
| [BomRoutingOperation](/api/rx-plugin-bom/classes/BomRoutingOperation.md)                   | 工序（`bom$routing_operation`，US-524 阶段 A/D）：`(routingId, operationSeq)` 唯一； 引用完整性指向工作中心；工序损耗与每道工序各自的 `scrap_convention`（D，与 US-511 同一记法）。                                                                                                                                                                           |
| [BomSubstituteGroup](/api/rx-plugin-bom/classes/BomSubstituteGroup.md)                     | 替代组（`bom$bom_substitute_group`，US-512 非 ECN 场景）。                                                                                                                                                                                                                                                                                                    |
| [BomSyncUnsupportedError](/api/rx-plugin-bom/classes/BomSyncUnsupportedError.md)           | BOM 实体声明同步配置（US-509 AC#12）：首轮不参与同步，配置校验即拒绝。                                                                                                                                                                                                                                                                                        |
| [BomTruncationError](/api/rx-plugin-bom/classes/BomTruncationError.md)                     | 展开 / 反查结果被截断（US-510 AC#11）：截断结果不是完整结果， 数量 / 成本 / 导出等消费方必须拒绝，不得把部分结果当完整结构。                                                                                                                                                                                                                                  |
| [BomWorkCenter](/api/rx-plugin-bom/classes/BomWorkCenter.md)                               | 工作中心（`bom$work_center`，US-524）：编码 + 组织，`(code, orgId)` 唯一； 阶段 B 补成本属性——`overheadRate`（制费，US-514 的 `overhead(n, L)` 输入：按换算到 `rate_uom` 的工时计；「按工时计制费」是故事未细说下的最小模型，golden 据此手写）。                                                                                                              |
| [BomWriteProtocolError](/api/rx-plugin-bom/classes/BomWriteProtocolError.md)               | 已发布头的写入协议违约（US-507 AC#10 / #13 / #14）。                                                                                                                                                                                                                                                                                                          |
| [RxDBPluginBom](/api/rx-plugin-bom/classes/RxDBPluginBom.md)                               | BOM 插件门面，提供领域查询并安装存储层约束。                                                                                                                                                                                                                                                                                                                  |

## Interfaces

| Interface                                                                           | Description                                                                                                                                                                                                                                                     |
| ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [BomEditorFields](/api/rx-plugin-bom/interfaces/BomEditorFields.md)                 | 原生有标签表单的字符串输入，三端共用转换入口。                                                                                                                                                                                                                  |
| [BomExportPayload](/api/rx-plugin-bom/interfaces/BomExportPayload.md)               | 导出体：`version` + 导出时点 + 组织维度（AC#4：`org_id` 在契约里显式）+ resolution manifest（US-508 / AC#9）+ 各层行数组。行是**按 [EXPORT\_TABLE\_COLUMNS](/api/rx-plugin-bom/variables/EXPORT_TABLE_COLUMNS.md) 列序的 位置数组**，十进制字段为规范十进制串。 |
| [BomExtStorageOptions](/api/rx-plugin-bom/interfaces/BomExtStorageOptions.md)       | 纯 BOM 存储配置；GIN 只声明给 PostgreSQL，默认不启用。                                                                                                                                                                                                          |
| [BomHotField](/api/rx-plugin-bom/interfaces/BomHotField.md)                         | 单个作用域内需要透明提升的 JSON 标量属性。                                                                                                                                                                                                                      |
| [BomImportResult](/api/rx-plugin-bom/interfaces/BomImportResult.md)                 | 整批导入结果：失败已回滚，成功头保持草稿，发布由调用方显式执行。                                                                                                                                                                                                |
| [BomInstanceNodeView](/api/rx-plugin-bom/interfaces/BomInstanceNodeView.md)         | 一次安装的实际事实，物料与修订名称来自实际修订。                                                                                                                                                                                                                |
| [BomInstanceQueryOptions](/api/rx-plugin-bom/interfaces/BomInstanceQueryOptions.md) | 实例查询时点与预算；没有时点表示读取历史。                                                                                                                                                                                                                      |
| [BomInstanceTraceMatch](/api/rx-plugin-bom/interfaces/BomInstanceTraceMatch.md)     | 命中的安装记录、所属整机与根到命中的完整事实路径。                                                                                                                                                                                                              |
| [BomInstanceTraceResult](/api/rx-plugin-bom/interfaces/BomInstanceTraceResult.md)   | 实例反查结果；路径未追到根时不产出不完整命中。                                                                                                                                                                                                                  |
| [BomInstanceTraceTarget](/api/rx-plugin-bom/interfaces/BomInstanceTraceTarget.md)   | 至少一个非空过滤条件；多个条件同时满足才匹配。                                                                                                                                                                                                                  |
| [BomInstanceTreeNode](/api/rx-plugin-bom/interfaces/BomInstanceTreeNode.md)         | 展开节点；路径包含根与自身的安装记录标识。                                                                                                                                                                                                                      |
| [BomInstanceTreeResult](/api/rx-plugin-bom/interfaces/BomInstanceTreeResult.md)     | 按层稳定排序的实例树；预算不足时明确标记截断。                                                                                                                                                                                                                  |
| [BomLineEditorState](/api/rx-plugin-bom/interfaces/BomLineEditorState.md)           | 独立行编辑的加载、保存与原始错误。                                                                                                                                                                                                                              |
| [BomLineEditorValue](/api/rx-plugin-bom/interfaces/BomLineEditorValue.md)           | 当前编辑发生项与真实写入边界。                                                                                                                                                                                                                                  |
| [BomSqlDialect](/api/rx-plugin-bom/interfaces/BomSqlDialect.md)                     | 占位符与表引用的方言差异。                                                                                                                                                                                                                                      |
| [BomViewCandidate](/api/rx-plugin-bom/interfaces/BomViewCandidate.md)               | 尚未裁决的候选组，只展示，不隐式选择。                                                                                                                                                                                                                          |
| [BomViewCommands](/api/rx-plugin-bom/interfaces/BomViewCommands.md)                 | 三框架绑定原样透传的共享命令。                                                                                                                                                                                                                                  |
| [BomViewHandle](/api/rx-plugin-bom/interfaces/BomViewHandle.md)                     | 共享控制器；框架层负责订阅并在销毁时释放。                                                                                                                                                                                                                      |
| [BomViewInput](/api/rx-plugin-bom/interfaces/BomViewInput.md)                       | 三框架共用的显式查询输入，不读取系统日期或全局数据库。                                                                                                                                                                                                          |
| [BomViewNode](/api/rx-plugin-bom/interfaces/BomViewNode.md)                         | 一个可见路径节点；相同物料在不同路径上有不同的 key。                                                                                                                                                                                                            |
| [BomViewSnapshot](/api/rx-plugin-bom/interfaces/BomViewSnapshot.md)                 | 同一读事务中的结构、数量与物料显示信息。                                                                                                                                                                                                                        |
| [BomViewState](/api/rx-plugin-bom/interfaces/BomViewState.md)                       | 三端使用同一状态；后台刷新保留原节点，避免销毁未变路径的 DOM。                                                                                                                                                                                                  |
| [CostCreditLine](/api/rx-plugin-bom/interfaces/CostCreditLine.md)                   | 一条副产抵减明细。                                                                                                                                                                                                                                              |
| [CostMaterialLine](/api/rx-plugin-bom/interfaces/CostMaterialLine.md)               | 一条材料明细（本层局部）。                                                                                                                                                                                                                                      |
| [CostNodeDetail](/api/rx-plugin-bom/interfaces/CostNodeDetail.md)                   | 一个成本节点的明细（逐层可展开）。                                                                                                                                                                                                                              |
| [CostProcessingLine](/api/rx-plugin-bom/interfaces/CostProcessingLine.md)           | 一条加工明细（一道工序）。                                                                                                                                                                                                                                      |
| [CostRollupBudgets](/api/rx-plugin-bom/interfaces/CostRollupBudgets.md)             | 成本明细树预算；每条共享 DAG 边在结果树中都算一个节点。                                                                                                                                                                                                         |
| [CostRollupContext](/api/rx-plugin-bom/interfaces/CostRollupContext.md)             | 成本卷算的上下文：评估日 + 币种 + 费率日（与 as_of_date 一并进缓存键）。                                                                                                                                                                                        |
| [CostRollupOptions](/api/rx-plugin-bom/interfaces/CostRollupOptions.md)             | 成本卷算选项。                                                                                                                                                                                                                                                  |
| [CostRollupResult](/api/rx-plugin-bom/interfaces/CostRollupResult.md)               | 卷算结果：根节点明细树（金额均为规范十进制串，币种由上下文给出）。                                                                                                                                                                                              |
| [Decimal](/api/rx-plugin-bom/interfaces/Decimal.md)                                 | 定点十进制：值 = coeff × 10^exp。                                                                                                                                                                                                                               |
| [EcnDiffEntry](/api/rx-plugin-bom/interfaces/EcnDiffEntry.md)                       | ECN 差异的一行（AC#2）：按逻辑行对齐的生效前后对比。                                                                                                                                                                                                            |
| [EcnDiffResult](/api/rx-plugin-bom/interfaces/EcnDiffResult.md)                     | ECN 差异结果（AC#2）。                                                                                                                                                                                                                                          |
| [EcnImpactResult](/api/rx-plugin-bom/interfaces/EcnImpactResult.md)                 | ECN 影响面结果（AC#1）：被改的父物料 + 按 where-used 走到顶的整机与路径。                                                                                                                                                                                       |
| [EffectiveDomain](/api/rx-plugin-bom/interfaces/EffectiveDomain.md)                 | 有效域（US-518）：日期 × 序列 × 批次三维的积。                                                                                                                                                                                                                  |
| [ExistingBomKeySets](/api/rx-plugin-bom/interfaces/ExistingBomKeySets.md)           | 库内已有的自然键集（按层；由事务门面用 [naturalKeyFor](/api/rx-plugin-bom/functions/naturalKeyFor.md) 构造，保证同口径）。                                                                                                                                      |
| [ExpansionBudgets](/api/rx-plugin-bom/interfaces/ExpansionBudgets.md)               | 展开 / 反查预算（US-510 AC#1/#10）：深度、展开数、返回路径数，任一触顶即截断。 数量展开（`explodeBom`）复用同一结算，节点即它生成的路径节点（需求行与虚拟件穿透）。                                                                                             |
| [ExpansionNode](/api/rx-plugin-bom/interfaces/ExpansionNode.md)                     | 展开 / 反查的一个结果节点（BFS 序）。                                                                                                                                                                                                                           |
| [ExpansionOptions](/api/rx-plugin-bom/interfaces/ExpansionOptions.md)               | 展开 / 反查选项。                                                                                                                                                                                                                                               |
| [ExpansionResult](/api/rx-plugin-bom/interfaces/ExpansionResult.md)                 | 展开 / 反查结果：BFS 序节点 + 截断标记（null = 完整）。                                                                                                                                                                                                         |
| [ExplosionManifest](/api/rx-plugin-bom/interfaces/ExplosionManifest.md)             | 展开 manifest：上下文、命中头与发生项、用到的换算率、公式信息与算法版本。                                                                                                                                                                                       |
| [ExplosionOptions](/api/rx-plugin-bom/interfaces/ExplosionOptions.md)               | 数量展开选项。                                                                                                                                                                                                                                                  |
| [ExplosionResult](/api/rx-plugin-bom/interfaces/ExplosionResult.md)                 | 一次数量展开的结果：需求行 + 产出量 + 穿透记录 + manifest + 截断标记。                                                                                                                                                                                          |
| [ExplosionSteps](/api/rx-plugin-bom/interfaces/ExplosionSteps.md)                   | 一条需求行的七步中间值（US-525 算式面板的展示输入；面板只展示、不重算）。                                                                                                                                                                                       |
| [ExplosionStepValue](/api/rx-plugin-bom/interfaces/ExplosionStepValue.md)           | 七步公式的一个中间量：值 + 单位。                                                                                                                                                                                                                               |
| [ExportRowBatch](/api/rx-plugin-bom/interfaces/ExportRowBatch.md)                   | 一个层的一批行（事务门面按同一层合并多次查询结果后分桶喂入）。                                                                                                                                                                                                  |
| [ExportSerializeMeta](/api/rx-plugin-bom/interfaces/ExportSerializeMeta.md)         | 序列化所需的元数据（由调用方给定，本模块不读时钟）。                                                                                                                                                                                                            |
| [ExtAttrDefShape](/api/rx-plugin-bom/interfaces/ExtAttrDefShape.md)                 | attr_def 的校验用形状（`enumValues` 为已解析的 JSON 数组，无枚举为 null）。                                                                                                                                                                                     |
| [ExtFilter](/api/rx-plugin-bom/interfaces/ExtFilter.md)                             | 单条扩展属性过滤：value 为单值（eq / ne / 范围）或数组（in）；exists 无需 value。                                                                                                                                                                               |
| [HistoryBatchInput](/api/rx-plugin-bom/interfaces/HistoryBatchInput.md)             | 一次历史装载的输入：批次号由调用方给定，同一输入装载两遍批次号逐字相同（AC#18）。                                                                                                                                                                               |
| [HistoryHeaderInput](/api/rx-plugin-bom/interfaces/HistoryHeaderInput.md)           | 一张历史头的输入：挂本批修订（按 `revisionIndex` 引用），含逻辑行与发生项。                                                                                                                                                                                     |
| [HistoryOccurrenceInput](/api/rx-plugin-bom/interfaces/HistoryOccurrenceInput.md)   | 一条历史行发生项输入（子件须为已存在的物料）。                                                                                                                                                                                                                  |
| [HistoryRevisionInput](/api/rx-plugin-bom/interfaces/HistoryRevisionInput.md)       | 一条历史修订输入。                                                                                                                                                                                                                                              |
| [ImportDiagnostic](/api/rx-plugin-bom/interfaces/ImportDiagnostic.md)               | 一条失败诊断：按自然键点名，消息内带 `source_ref`；与输入行序无关。                                                                                                                                                                                             |
| [ImportRecord](/api/rx-plugin-bom/interfaces/ImportRecord.md)                       | 一条已解析的导入记录：层 + 自然键 + 原始数据（含 `source_ref`）。                                                                                                                                                                                               |
| [ImportValidationResult](/api/rx-plugin-bom/interfaces/ImportValidationResult.md)   | 校验结果：`ok` = 无诊断；诊断已按自然键（再按消息文本）排序，完全确定。                                                                                                                                                                                         |
| [JointCostOutput](/api/rx-plugin-bom/interfaces/JointCostOutput.md)                 | 分配后的批成本与单位成本，金额保持规范十进制串。                                                                                                                                                                                                                |
| [JointCostSourceUse](/api/rx-plugin-bom/interfaces/JointCostSourceUse.md)           | 实际用于下游材料计价的联产来源依据。                                                                                                                                                                                                                            |
| [JointCostSummary](/api/rx-plugin-bom/interfaces/JointCostSummary.md)               | 过程净联合成本与全部主产物的稳定分配结果。                                                                                                                                                                                                                      |
| [MappingCoverageResult](/api/rx-plugin-bom/interfaces/MappingCoverageResult.md)     | 覆盖率结果（AC#5/#6/#13/#14）。                                                                                                                                                                                                                                 |
| [MappingGap](/api/rx-plugin-bom/interfaces/MappingGap.md)                           | 缺口查询结果：一条映射的基线/当前差异。                                                                                                                                                                                                                         |
| [MappingGapsResult](/api/rx-plugin-bom/interfaces/MappingGapsResult.md)             | 缺口查询结果集。                                                                                                                                                                                                                                                |
| [MappingSaveInput](/api/rx-plugin-bom/interfaces/MappingSaveInput.md)               | 一条映射的保存输入（scopeId + 六态 + 两侧行 + 可选路径）。                                                                                                                                                                                                      |
| [MappingStep](/api/rx-plugin-bom/interfaces/MappingStep.md)                         | 一条解析步骤（US-516 基线单元）：(逻辑行, 该行有效发生项, 解析所得修订)。                                                                                                                                                                                       |
| [MapScopeInfo](/api/rx-plugin-bom/interfaces/MapScopeInfo.md)                       | 范围信息（保存校验与覆盖率共用）。                                                                                                                                                                                                                              |
| [OutputLine](/api/rx-plugin-bom/interfaces/OutputLine.md)                           | 一条产出量（副产、废料与联产品均不进入投入需求行）。                                                                                                                                                                                                            |
| [PenetrationRecord](/api/rx-plugin-bom/interfaces/PenetrationRecord.md)             | 一次穿透记录（虚拟件不产需求行，但其第 7 步判定与换算要能在算式面板摊开）。                                                                                                                                                                                     |
| [PlannedQuantity](/api/rx-plugin-bom/interfaces/PlannedQuantity.md)                 | 调用方给的计划量：值 + 单位（归一后成为根头的 P）。                                                                                                                                                                                                             |
| [RequirementLine](/api/rx-plugin-bom/interfaces/RequirementLine.md)                 | 一条需求行（非虚拟件的向上取整结果；虚拟件不产出需求行）。                                                                                                                                                                                                      |
| [ResolutionContext](/api/rx-plugin-bom/interfaces/ResolutionContext.md)             | 解析上下文：类型、组织、评估日与备选选择。                                                                                                                                                                                                                      |
| [ResolutionManifest](/api/rx-plugin-bom/interfaces/ResolutionManifest.md)           | 解析 manifest：命中的头、发生项 ID、每条发生项解析所得子件修订与上下文。                                                                                                                                                                                        |
| [ResolutionResult](/api/rx-plugin-bom/interfaces/ResolutionResult.md)               | 一次解析的结果：有效行集 + manifest。                                                                                                                                                                                                                           |
| [ResolvedLineOccurrence](/api/rx-plugin-bom/interfaces/ResolvedLineOccurrence.md)   | 解析出的一行发生项（已按上下文过滤与修订解析）。                                                                                                                                                                                                                |
| [ResolveTarget](/api/rx-plugin-bom/interfaces/ResolveTarget.md)                     | 解析目标：按时点选择父修订，或显式指定修订。                                                                                                                                                                                                                    |
| [UnresolvedAlternative](/api/rx-plugin-bom/interfaces/UnresolvedAlternative.md)     | 备选选择不唯一时的候选（调用方裁决，不擅自挑）。                                                                                                                                                                                                                |
| [UomConversionRates](/api/rx-plugin-bom/interfaces/UomConversionRates.md)           | 换算率来源：行级（优先）→ 物料级；均缺失且跨量纲时拒绝。                                                                                                                                                                                                        |
| [WhereUsedTarget](/api/rx-plugin-bom/interfaces/WhereUsedTarget.md)                 | where-used 反查目标：给定子件物料。                                                                                                                                                                                                                             |

## Type Aliases

| Type Alias                                                                  | Description                                                                                |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| [BomOccurrencePatch](/api/rx-plugin-bom/type-aliases/BomOccurrencePatch.md) | 行编辑仅暴露已交付的四类字段，写入仍经过 BOM 仓储。                                        |
| [BomType](/api/rx-plugin-bom/type-aliases/BomType.md)                       | BOM 类型轴（与 import('../entities.js').BomHeader 的 `bomType` 一致）。                    |
| [ConditionAst](/api/rx-plugin-bom/type-aliases/ConditionAst.md)             | 选择条件 AST。                                                                             |
| [ExportTable](/api/rx-plugin-bom/type-aliases/ExportTable.md)               | 导出层（与导入契约的同名层一一对应，见 import-contract.ts）。                              |
| [ExtAttrQueryFilter](/api/rx-plugin-bom/type-aliases/ExtAttrQueryFilter.md) | 查询时类型来自属性声明，调用方只提供字段、操作符与值。                                     |
| [ExtAttrScope](/api/rx-plugin-bom/type-aliases/ExtAttrScope.md)             | 扩展属性所在的三种实体作用域。                                                             |
| [ExtFilterDialect](/api/rx-plugin-bom/type-aliases/ExtFilterDialect.md)     | 过滤方言（与 bomSqlDialectFor 的适配器口径一致）。                                         |
| [ExtFilterOp](/api/rx-plugin-bom/type-aliases/ExtFilterOp.md)               | 过滤操作符（US-519：等值 / 不等 / 集合 / 数值与日期范围 / 存在性）。                       |
| [ExtWriteMode](/api/rx-plugin-bom/type-aliases/ExtWriteMode.md)             | 写入模式：create / update-complete 强制必填；update-partial 不触碰扩展属性不强制。         |
| [ImportKind](/api/rx-plugin-bom/type-aliases/ImportKind.md)                 | 导入记录层。                                                                               |
| [TruncationReason](/api/rx-plugin-bom/type-aliases/TruncationReason.md)     | 展开 / 反查的截断原因（US-510 AC#1/#10）：深度、展开数、返回路径数任一触顶，或调用方取消。 |

## Variables

| Variable                                                                                            | Description                                                                                                                                                                                                                                                                           |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [BOM\_CYCLE\_DEPTH\_LIMIT](/api/rx-plugin-bom/variables/BOM_CYCLE_DEPTH_LIMIT.md)                   | 判环递归 CTE 的深度硬上限；触顶即拒绝，避免把无法完成的判定当成无环。                                                                                                                                                                                                                 |
| [BOM\_CYCLE\_PREFIX](/api/rx-plugin-bom/variables/BOM_CYCLE_PREFIX.md)                              | 触发器判环前缀；路径以 `>` 连接，深度与远程配置守卫有独立载荷。                                                                                                                                                                                                                       |
| [BOM\_DECIMAL\_FORMAT\_PREFIX](/api/rx-plugin-bom/variables/BOM_DECIMAL_FORMAT_PREFIX.md)           | SQLite 触发器消息前缀：十进制格式。                                                                                                                                                                                                                                                   |
| [BOM\_EDITOR\_INPUTS](/api/rx-plugin-bom/variables/BOM_EDITOR_INPUTS.md)                            | 三框架原生编辑表单的字段、标签和输入类型。                                                                                                                                                                                                                                            |
| [BOM\_EFFECTIVITY\_OVERLAP\_PREFIX](/api/rx-plugin-bom/variables/BOM_EFFECTIVITY_OVERLAP_PREFIX.md) | 序列 / 批次有效域三维重叠的存储层消息前缀（US-518，触发器 RAISE 归一入口）。                                                                                                                                                                                                          |
| [BOM\_ENTITIES](/api/rx-plugin-bom/variables/BOM_ENTITIES.md)                                       | BOM 实体全集（触发器安装按此清单在 schema 里找实体）。                                                                                                                                                                                                                                |
| [BOM\_INSTANCE\_PREFIX](/api/rx-plugin-bom/variables/BOM_INSTANCE_PREFIX.md)                        | 实例约束前缀；与主数据环判定分开归一。                                                                                                                                                                                                                                                |
| [BOM\_PUBLISH\_VALIDATION\_PREFIX](/api/rx-plugin-bom/variables/BOM_PUBLISH_VALIDATION_PREFIX.md)   | SQLite 触发器消息前缀：发布校验。                                                                                                                                                                                                                                                     |
| [BOM\_VIEW\_STYLES](/api/rx-plugin-bom/variables/BOM_VIEW_STYLES.md)                                | 三框架使用相同视觉规则；原生控件、状态与焦点拥有清晰对比度。                                                                                                                                                                                                                          |
| [BOM\_WRITE\_PROTOCOL\_PREFIX](/api/rx-plugin-bom/variables/BOM_WRITE_PROTOCOL_PREFIX.md)           | SQLite 触发器消息前缀：写入协议。                                                                                                                                                                                                                                                     |
| [CONDITION\_GRAMMAR\_VERSION](/api/rx-plugin-bom/variables/CONDITION_GRAMMAR_VERSION.md)            | 选择条件语法版本：语法升级时递增，旧条件按旧版本求值（与 US-511 公式语法版本同构）。                                                                                                                                                                                                  |
| [DECIMAL\_CANONICAL\_RE](/api/rx-plugin-bom/variables/DECIMAL_CANONICAL_RE.md)                      | 规范十进制串的正则（DECIMAL\_CANONICAL\_PATTERN）。                                                                                                                                                                                                                                   |
| [DECIMAL\_FIELDS](/api/rx-plugin-bom/variables/DECIMAL_FIELDS.md)                                   | 十进制字段清单（US-511 十进制值合同）：出现在记录里就必须是字符串，收到 JSON number 即拒绝 （AC#14——精度已在调用方的解析里丢失，不能装作没丢）；`null` 放行（可空字段）。 由十进制列登记（decimal-columns）按导入记录层的实体派生（`ratio` 属 US-520 工序分摊子表），登记序即清单序。 |
| [DECIMAL\_MAX\_SIGNIFICANT\_DIGITS](/api/rx-plugin-bom/variables/DECIMAL_MAX_SIGNIFICANT_DIGITS.md) | 有效数字上限（34 位，decimal128 语义）。                                                                                                                                                                                                                                              |
| [DEFAULT\_COST\_ROLLUP\_BUDGETS](/api/rx-plugin-bom/variables/DEFAULT_COST_ROLLUP_BUDGETS.md)       | 成本明细默认预算，与数量展开保持同一安全量级。                                                                                                                                                                                                                                        |
| [EXPLOSION\_ALGORITHM\_VERSION](/api/rx-plugin-bom/variables/EXPLOSION_ALGORITHM_VERSION.md)        | 展开算法版本：比例乘除一次舍入，其余中间量34位half-even，需求行向上取整。                                                                                                                                                                                                             |
| [EXPORT\_CONTRACT\_VERSION](/api/rx-plugin-bom/variables/EXPORT_CONTRACT_VERSION.md)                | 导出契约版本号（进 api-baseline，破坏性变更被门禁拦下，AC#1）。                                                                                                                                                                                                                       |
| [EXPORT\_TABLE\_COLUMNS](/api/rx-plugin-bom/variables/EXPORT_TABLE_COLUMNS.md)                      | 各层的契约列序（祖先身份列铺平在前、本层数据列在后——与导入契约的扁平记录互逆， 导出体可直接重导）。十进制列 = 本清单与 [DECIMAL\_FIELDS](/api/rx-plugin-bom/variables/DECIMAL_FIELDS.md) 的交集。                                                                                     |
| [FORMULA\_GRAMMAR\_VERSION](/api/rx-plugin-bom/variables/FORMULA_GRAMMAR_VERSION.md)                | 公式语法版本：语法升级时递增，旧公式按旧版本求值。                                                                                                                                                                                                                                    |
| [IMPORT\_KINDS](/api/rx-plugin-bom/variables/IMPORT_KINDS.md)                                       | 导入记录层（与导出契约的同名层一一对应，见 export-contract.ts）。                                                                                                                                                                                                                     |
| [pgliteBomDialect](/api/rx-plugin-bom/variables/pgliteBomDialect.md)                                | PGlite 方言：`$n` 占位符、`bom"."表` 表引用。                                                                                                                                                                                                                                         |
| [rxDBPluginBom](/api/rx-plugin-bom/variables/rxDBPluginBom.md)                                      | 为数据库注册 BOM 仓储、领域门面和可达维护系统。                                                                                                                                                                                                                                       |
| [sqliteBomDialect](/api/rx-plugin-bom/variables/sqliteBomDialect.md)                                | SQLite 方言：`?` 占位符、`bom$表` 表名、Date → ISO 文本。                                                                                                                                                                                                                             |

## Functions

| Function                                                                                         | Description                                                                                                                                                                                                                                                      |
| ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [assertCompleteResolution](/api/rx-plugin-bom/functions/assertCompleteResolution.md)             | 完整性守卫（US-510 AC#11）：截断结果与未裁决备选不是完整结果， 数量 / 成本 / 导出等消费方必须先过此守卫，不得把部分结果当完整结构。                                                                                                                              |
| [bomEditorFields](/api/rx-plugin-bom/functions/bomEditorFields.md)                               | 把领域编辑值映射为 UTC 原生表单字段；空目标使用空字符串。                                                                                                                                                                                                        |
| [bomErrorText](/api/rx-plugin-bom/functions/bomErrorText.md)                                     | 原样呈现领域错误消息及结构化信息，不在框架层重建业务错误。                                                                                                                                                                                                       |
| [bomSqlDialectFor](/api/rx-plugin-bom/functions/bomSqlDialectFor.md)                             | 按适配器名选方言；未知后端抛错（与触发器后端的口径一致）。                                                                                                                                                                                                       |
| [buildExtFilterSql](/api/rx-plugin-bom/functions/buildExtFilterSql.md)                           | 生成扩展属性过滤谓词片段（US-519 AC#4）：只生成 SQL，不执行查询。                                                                                                                                                                                                |
| [buildUnitLotOverlapGuardPg](/api/rx-plugin-bom/functions/buildUnitLotOverlapGuardPg.md)         | PGlite 侧三维重叠守卫：plpgsql 函数 + 触发器（与 SQLite 同口径）。 违规行 SELECT ... INTO violation → RAISE EXCEPTION '%'（先例：阶梯 / 位号发布校验）。                                                                                                         |
| [buildUnitLotOverlapGuardSqlite](/api/rx-plugin-bom/functions/buildUnitLotOverlapGuardSqlite.md) | SQLite 侧三维重叠守卫：`bom_line_occurrence` 的 BEFORE INSERT / BEFORE UPDATE 触发器， 同 `lineId` 的既有行（按 id 排除自身）与 NEW 行三维同时相交即 RAISE(ABORT, 带 detail 消息)。 不设头状态门槛——有效域交集是逻辑行的域不变量（同 US-508 日期排他的作用域）。 |
| [ceilToDecimalPlaces](/api/rx-plugin-bom/functions/ceilToDecimalPlaces.md)                       | 向上取整到指定小数位（需求行舍入；零值不动）。                                                                                                                                                                                                                   |
| [checkConfigCompleteness](/api/rx-plugin-bom/functions/checkConfigCompleteness.md)               | 必选特征完整性判定（AC#3）                                                                                                                                                                                                                                       |
| [checkConfigConflicts](/api/rx-plugin-bom/functions/checkConfigConflicts.md)                     | 依赖约束冲突判定（AC#2）：对给定配置输入分别求两侧条件，按种类判冲突。                                                                                                                                                                                           |
| [confirmMapping](/api/rx-plugin-bom/functions/confirmMapping.md)                                 | 按需确认映射，解析、校验与基线推进仍共用原有事务。                                                                                                                                                                                                               |
| [convertUom](/api/rx-plugin-bom/functions/convertUom.md)                                         | 把规范十进制串从 `from` 单位换算到 `to` 单位。                                                                                                                                                                                                                   |
| [createBomExtStorage](/api/rx-plugin-bom/functions/createBomExtStorage.md)                       | 构造独立、冻结的三作用域存储声明，不修改 BOM 实体类。                                                                                                                                                                                                            |
| [createBomExtStorageMigration](/api/rx-plugin-bom/functions/createBomExtStorageMigration.md)     | 先审计原始 JSON 与待补热键的类型，再在既有用户迁移事务内补齐缺失的存储声明。                                                                                                                                                                                     |
| [createBomView](/api/rx-plugin-bom/functions/createBomView.md)                                   | 创建显式数据库下的 BOM 交互视图；最后订阅释放时停止查询，destroy 终止整个 handle。                                                                                                                                                                               |
| [createBomViewSession](/api/rx-plugin-bom/functions/createBomViewSession.md)                     | 三框架共享挂载、输入去重和命令委托；工厂由框架层传入，状态以回调交付。                                                                                                                                                                                           |
| [cycleConstraintDdlForRemotePg](/api/rx-plugin-bom/functions/cycleConstraintDdlForRemotePg.md)   | 生成远端 PostgreSQL 的BOM可达性、判环与增量维护部署DDL。                                                                                                                                                                                                         |
| [decimalAdd](/api/rx-plugin-bom/functions/decimalAdd.md)                                         | 加法（指数对齐后整数相加，收敛到 34 位）。                                                                                                                                                                                                                       |
| [decimalCmp](/api/rx-plugin-bom/functions/decimalCmp.md)                                         | 三态比较（−1 / 0 / 1）。                                                                                                                                                                                                                                         |
| [decimalDiv](/api/rx-plugin-bom/functions/decimalDiv.md)                                         | 除法（34 位有效数字 half-even；除数为零抛错）。                                                                                                                                                                                                                  |
| [decimalFromCanonical](/api/rx-plugin-bom/functions/decimalFromCanonical.md)                     | 解析规范十进制串（可选负号、无指数、无前导/尾随零，见 `DECIMAL_CANONICAL_RE`）。                                                                                                                                                                                 |
| [decimalIsNegative](/api/rx-plugin-bom/functions/decimalIsNegative.md)                           | 是否为负。                                                                                                                                                                                                                                                       |
| [decimalIsZero](/api/rx-plugin-bom/functions/decimalIsZero.md)                                   | 是否为零。                                                                                                                                                                                                                                                       |
| [decimalMul](/api/rx-plugin-bom/functions/decimalMul.md)                                         | 乘法（系数相乘、指数相加，收敛到 34 位）。                                                                                                                                                                                                                       |
| [decimalSub](/api/rx-plugin-bom/functions/decimalSub.md)                                         | 减法（指数对齐后整数相减，收敛到 34 位）。                                                                                                                                                                                                                       |
| [decimalToCanonical](/api/rx-plugin-bom/functions/decimalToCanonical.md)                         | 序列化为规范十进制串（与 `DECIMAL_CANONICAL_RE` 同形）。                                                                                                                                                                                                         |
| [describeCandidates](/api/rx-plugin-bom/functions/describeCandidates.md)                         | 候选清单文本（AC#6 的 `unresolved` 列候选用）：「#1 候选：unit ≤ 136」形态， 每条候选按自己的序列区间折叠描述。                                                                                                                                                  |
| [ecnDiff](/api/rx-plugin-bom/functions/ecnDiff.md)                                               | 按需读取ECN生效前后的发生项差异。                                                                                                                                                                                                                                |
| [ecnImpact](/api/rx-plugin-bom/functions/ecnImpact.md)                                           | 按需读取ECN影响范围，沿用既有解析与错误合同。                                                                                                                                                                                                                    |
| [effectiveDomainsOverlap](/api/rx-plugin-bom/functions/effectiveDomainsOverlap.md)               | 两个有效域是否重叠（三维**同时**相交才算重叠，AC#5）。                                                                                                                                                                                                           |
| [evaluateCondition](/api/rx-plugin-bom/functions/evaluateCondition.md)                           | 求值选择条件：特征未选中 = 该特征的值集合为空。                                                                                                                                                                                                                  |
| [evaluateFormula](/api/rx-plugin-bom/functions/evaluateFormula.md)                               | 求值公式（受限语法），返回规范十进制串。                                                                                                                                                                                                                         |
| [expandBom](/api/rx-plugin-bom/functions/expandBom.md)                                           | 按需加载下钻引擎，保持显式上下文、单快照与预算合同。                                                                                                                                                                                                             |
| [explodeBom](/api/rx-plugin-bom/functions/explodeBom.md)                                         | 按需装载数量引擎，保留单快照、预算与部分结果合同。                                                                                                                                                                                                               |
| [exportBom](/api/rx-plugin-bom/functions/exportBom.md)                                           | 按需装载同快照导出，完整性与原始错误仍由共享实现验证。                                                                                                                                                                                                           |
| [filterByAttr](/api/rx-plugin-bom/functions/filterByAttr.md)                                     | 在同一快照内读取属性声明并执行过滤，未知属性或类型错误直接拒绝。                                                                                                                                                                                                 |
| [handleBomTreeKey](/api/rx-plugin-bom/functions/handleBomTreeKey.md)                             | 执行三框架共用的树键盘语义，返回是否消费该按键。                                                                                                                                                                                                                 |
| [importBomDraft](/api/rx-plugin-bom/functions/importBomDraft.md)                                 | 按需装载原子草稿导入，发布仍由调用方显式执行。                                                                                                                                                                                                                   |
| [initialBomViewState](/api/rx-plugin-bom/functions/initialBomViewState.md)                       | 每个绑定各自创建初态，不共享可变的节点或编辑对象。                                                                                                                                                                                                               |
| [isDecimalString](/api/rx-plugin-bom/functions/isDecimalString.md)                               | 规范十进制串判定（与 [DECIMAL\_CANONICAL\_RE](/api/rx-plugin-bom/variables/DECIMAL_CANONICAL_RE.md) 同口径——存储层触发器与入口校验 共用同一份定义）：无符号、无指数、无前导零（单个 `0` 除外）、小数无尾随零。                                                   |
| [loadHistory](/api/rx-plugin-bom/functions/loadHistory.md)                                       | 按需装载历史写入通道；保持单事务装载与原错误合同。                                                                                                                                                                                                               |
| [lotMatches](/api/rx-plugin-bom/functions/lotMatches.md)                                         | 批次号是否命中批次集合（精确匹配）。                                                                                                                                                                                                                             |
| [lotSetsOverlap](/api/rx-plugin-bom/functions/lotSetsOverlap.md)                                 | 两个批次集合是否相交（NULL = 全部批次，与任何集合相交）。                                                                                                                                                                                                        |
| [mappingCoverage](/api/rx-plugin-bom/functions/mappingCoverage.md)                               | 按需计算完整结构的映射覆盖率，保持截断与未裁决的拒绝合同。                                                                                                                                                                                                       |
| [mappingGaps](/api/rx-plugin-bom/functions/mappingGaps.md)                                       | 按需读取映射跟进缺口，保持逐映射隔离的判定合同。                                                                                                                                                                                                                 |
| [naturalKeyFor](/api/rx-plugin-bom/functions/naturalKeyFor.md)                                   | 按「父键 + 标识列」构造自然键（JSON 数组文本，如 `["revision","A001","RevA"]`）。                                                                                                                                                                                |
| [normalizeBomError](/api/rx-plugin-bom/functions/normalizeBomError.md)                           | 把底层适配器错误归一为 BOM 错误类                                                                                                                                                                                                                                |
| [normalizeDecimalString](/api/rx-plugin-bom/functions/normalizeDecimalString.md)                 | 把入口输入规范化为规范十进制串                                                                                                                                                                                                                                   |
| [normalizeExtValue](/api/rx-plugin-bom/functions/normalizeExtValue.md)                           | 把扩展属性序列化为规范 JSON 文本（键序稳定、无 undefined / 函数）。                                                                                                                                                                                              |
| [parseBomEditorFields](/api/rx-plugin-bom/functions/parseBomEditorFields.md)                     | 三端共用的表单转换；十进制值仍由仓储规范化，空工序与结束日期表示 null。                                                                                                                                                                                          |
| [parseCondition](/api/rx-plugin-bom/functions/parseCondition.md)                                 | 解析选择条件（语法版本 [CONDITION\_GRAMMAR\_VERSION](/api/rx-plugin-bom/variables/CONDITION_GRAMMAR_VERSION.md)）                                                                                                                                                |
| [parseImportPayload](/api/rx-plugin-bom/functions/parseImportPayload.md)                         | 解析并结构校验导入载荷（已 `JSON.parse` 的 JSON 值）。                                                                                                                                                                                                           |
| [parseLotCodes](/api/rx-plugin-bom/functions/parseLotCodes.md)                                   | 解析批次集合存储文本（JSON 字符串数组）。                                                                                                                                                                                                                        |
| [parseNaturalKey](/api/rx-plugin-bom/functions/parseNaturalKey.md)                               | 把自然键文本解析回层与标识列段（[naturalKeyFor](/api/rx-plugin-bom/functions/naturalKeyFor.md) 的逆操作； 判环时从库内键集还原物料边用）。                                                                                                                       |
| [positionText](/api/rx-plugin-bom/functions/positionText.md)                                     | 将条件解析位置转为面向用户的行列文本。                                                                                                                                                                                                                           |
| [resolveBom](/api/rx-plugin-bom/functions/resolveBom.md)                                         | 按上下文解析父修订 / 头 / 行发生项，返回有效行集与 manifest。                                                                                                                                                                                                    |
| [rollupCost](/api/rx-plugin-bom/functions/rollupCost.md)                                         | 按需加载成本引擎，保持原单快照卷算、缺失与错误合同。                                                                                                                                                                                                             |
| [roundToDecimalPlaces](/api/rx-plugin-bom/functions/roundToDecimalPlaces.md)                     | 按指定小数位数做偶数舍入，保留有符号中间量的精确十进制语义。                                                                                                                                                                                                     |
| [roundToSignificant](/api/rx-plugin-bom/functions/roundToSignificant.md)                         | 收敛到 `digits` 位有效数字（half-even）。                                                                                                                                                                                                                        |
| [saveMapping](/api/rx-plugin-bom/functions/saveMapping.md)                                       | 按需加载映射保存实现，校验与写入仍由同一领域入口处理。                                                                                                                                                                                                           |
| [selectCandidatesByUnit](/api/rx-plugin-bom/functions/selectCandidatesByUnit.md)                 | 按序列号选出命中的候选下标（AC#6 判定）：`unit` 给定时返回命中的候选下标； 未给时返回**全部**候选下标——消费方按「多于一个候选」标 `unresolved` 并列候选， 需要完整结构的消费方（MRP 导出 / 成本卷算）一律拒绝，不得擅自挑。                                      |
| [serializeExportRows](/api/rx-plugin-bom/functions/serializeExportRows.md)                       | 把各层行批序列化为导出体：按层分桶；行宽必须与契约列宽一致；十进制字段必须是规范 十进制串（可空列 `null` 放行），非规范即抛、点名表与列——契约只产出可信的十进制文本。                                                                                            |
| [unitFromGtUnitToCheck](/api/rx-plugin-bom/functions/unitFromGtUnitToCheck.md)                   | AC#4 的 `unit_from ≤ unit_to` 单行 CHECK 表达式文本（给主会话接入实体 checks 用）。                                                                                                                                                                              |
| [unitIntervalMatches](/api/rx-plugin-bom/functions/unitIntervalMatches.md)                       | 序列号是否落在闭区间 `[unitFrom, unitTo]` 内（NULL 侧无界）。                                                                                                                                                                                                    |
| [unitIntervalOverlaps](/api/rx-plugin-bom/functions/unitIntervalOverlaps.md)                     | 两个序列闭区间是否相交（NULL 侧视作 1 / 无上界）。                                                                                                                                                                                                               |
| [validateConditionReferences](/api/rx-plugin-bom/functions/validateConditionReferences.md)       | 保存期校验选择条件的引用（AC#5）：解析后遍历 AST，特征与值必须存在于已知集合。                                                                                                                                                                                   |
| [validateExportReady](/api/rx-plugin-bom/functions/validateExportReady.md)                       | 校验展开结果是否可导出（US-521 AC#8）：标 `truncated` 或存在 `unresolved` 即拒绝， 错误点名原因与涉及的行 / 组——截断或未解析的结构交给 MRP 就是一份看起来正常的错误需求。                                                                                        |
| [validateExtWrite](/api/rx-plugin-bom/functions/validateExtWrite.md)                             | 写入期扩展属性校验（US-519 AC#1 / #2 / #5 / #6）。                                                                                                                                                                                                               |
| [validateImportRecords](/api/rx-plugin-bom/functions/validateImportRecords.md)                   | 校验一批导入记录（重复 / 依赖缺失 / 环三类预检），返回**全部**失败行的诊断。                                                                                                                                                                                     |
| [whereUsed](/api/rx-plugin-bom/functions/whereUsed.md)                                           | 按需加载反查引擎，保留每条使用方路径及截断标记。                                                                                                                                                                                                                 |
