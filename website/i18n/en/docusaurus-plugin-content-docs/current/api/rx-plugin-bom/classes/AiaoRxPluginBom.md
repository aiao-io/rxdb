# AiaoRxPluginBom

Defined in: [packages/rx-plugin-bom/src/plugin.ts:205](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/plugin.ts#L205)

BOM 插件门面，提供领域查询并安装存储层约束。

## Extends

- [`AiaoRxPluginBase`](/api/rx/classes/AiaoRxPluginBase.md)

## Implements

- [`IAiaoRxPlugin`](/api/rx/interfaces/IAiaoRxPlugin.md)

## Constructors

### Constructor

```ts
new AiaoRxPluginBom(rx): AiaoRxPluginBom;
```

Defined in: [packages/rx-plugin-bom/src/plugin.ts:212](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/plugin.ts#L212)

#### Parameters

| Parameter | Type                                  |
| --------- | ------------------------------------- |
| `rx`      | [`AiaoRx`](/api/rx/classes/AiaoRx.md) |

#### Returns

`AiaoRxPluginBom`

#### Overrides

[`AiaoRxPluginBase`](/api/rx/classes/AiaoRxPluginBase.md).[`constructor`](/api/rx/classes/AiaoRxPluginBase.md#constructor)

## Properties

### inject \{#inject\}

```ts
readonly inject: readonly ["adapter:local"];
```

Defined in: [packages/rx-plugin-bom/src/plugin.ts:207](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/plugin.ts#L207)

声明本插件需要哪些依赖就绪之后才能安装。

#### Remarks

不声明（或声明空数组）= 无依赖，`init()` 时立即安装，行为与本字段引入之前完全一致。

声明之后由宿主负责时序，插件**不要**在 `install()` 里再自己等一遍：宿主的
`connect()` 本身就在等插件安装，插件反过来等 `connect()` 会自等死锁。这正是本字段
存在的理由——在它之前，搜索插件只能靠「`adapterConnected$` 在插件安装之前置位」
这条脆弱的时序约定绕开死锁。

依赖不满足时：该插件**不安装**、不产生作用域、不进入宿主的安装等待集合，因此
`connect()` 照常 resolve 而不是挂起；宿主另有一次 `console.warn` 列出缺失项，不静默。

依赖按**实例引用**记账而不是按名字或布尔位。同名适配器换了新实例（中途从未变为空）
同样算一次纪元变化：旧作用域被释放，插件以新实例重装并拿到全新的子作用域。
反过来，同一纪元内安装失败**不会**自动重试——重试只发生在纪元真的变了的时候。

阶段 A 只解析 `adapter:*`。此时声明 `plugin:*` 语法合法，但解析结果恒为「未就绪」，
插件会停在等待态并触发上述 warn，不会静默消失。

#### Example

```ts
readonly inject = ['adapter:local'] as const;

async install(scope: LifecycleScope) {
  // 到这里 adapter:local 一定已就绪，直接取用即可
  const adapter = this.rx.localAdapterSync;
}
```

#### Implementation of

[`IAiaoRxPlugin`](/api/rx/interfaces/IAiaoRxPlugin.md).[`inject`](/api/rx/interfaces/IAiaoRxPlugin.md#inject)

---

### lifecycle \{#lifecycle\}

```ts
readonly lifecycle: "scoped";
```

Defined in: [packages/rx-plugin-bom/src/plugin.ts:206](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/plugin.ts#L206)

声明本插件已迁移到作用域拆卸。

#### Remarks

取值为 `'scoped'` 时宿主释放完插件作用域就收手，**不再**调用 [IAiaoRxPlugin.destroy](/api/rx/interfaces/IAiaoRxPlugin.md#destroy)。
双版本插件（既要能装进旧宿主又要能装进新宿主）两样都写：旧宿主不认识本字段、只会走
`destroy()`；新宿主认识，于是只走作用域，两边都不会清理两次。

之所以要显式标记而不是去看 `install.length` 有没有形参：转译产物、`Function.prototype.bind`
与压缩器都会改写形参个数，把它当契约会误判。

#### Implementation of

[`IAiaoRxPlugin`](/api/rx/interfaces/IAiaoRxPlugin.md).[`lifecycle`](/api/rx/interfaces/IAiaoRxPlugin.md#lifecycle)

---

### name \{#name\}

```ts
name: Uncapitalize<string> = 'bom';
```

Defined in: [packages/rx-plugin-bom/src/plugin.ts:208](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/plugin.ts#L208)

插件名，用于日志与宿主侧的错误归因

#### Implementation of

[`IAiaoRxPlugin`](/api/rx/interfaces/IAiaoRxPlugin.md).[`name`](/api/rx/interfaces/IAiaoRxPlugin.md#name)

---

### rx \{#rx\}

```ts
protected readonly rx: AiaoRx;
```

Defined in: packages/rx/dist/rx-plugin.d.ts:183

#### Inherited from

[`AiaoRxPluginBase`](/api/rx/classes/AiaoRxPluginBase.md).[`rx`](/api/rx/classes/AiaoRxPluginBase.md#rx)

---

### system \{#system\}

```ts
readonly system: AiaoRxSystemContribution;
```

Defined in: [packages/rx-plugin-bom/src/plugin.ts:210](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/plugin.ts#L210)

内部可达性实体的建表与升级贡献。

#### Implementation of

[`IAiaoRxPlugin`](/api/rx/interfaces/IAiaoRxPlugin.md).[`system`](/api/rx/interfaces/IAiaoRxPlugin.md#system)

## Methods

### cycleConstraintDdlForRemotePg() \{#cycleconstraintddlforremotepg\}

```ts
cycleConstraintDdlForRemotePg(): string;
```

Defined in: [packages/rx-plugin-bom/src/plugin.ts:277](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/plugin.ts#L277)

远端PostgreSQL的写入期环约束DDL，部署由调用方负责。

#### Returns

`string`

---

### ecnDiff() \{#ecndiff\}

```ts
ecnDiff(ecnId): Promise<EcnDiffResult>;
```

Defined in: [packages/rx-plugin-bom/src/plugin.ts:332](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/plugin.ts#L332)

ECN 差异（US-515 AC#2）：生效前后两个评估日对涉及的头各解析一次，按逻辑行对齐
对比——新增 / 删除（截止）/ 改量 / 改版（换子件）四类。

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `ecnId`   | `string` |

#### Returns

`Promise`&lt;[`EcnDiffResult`](/api/rx-plugin-bom/interfaces/EcnDiffResult.md)&gt;

---

### ecnImpact() \{#ecnimpact\}

```ts
ecnImpact(ecnId): Promise<EcnImpactResult>;
```

Defined in: [packages/rx-plugin-bom/src/plugin.ts:324](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/plugin.ts#L324)

ECN 影响面（US-515 AC#1）：成员发生项的头物料按 ECN 生效日 where-used 走到顶，
返回被改物料、顶层整机与命中路径。

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `ecnId`   | `string` |

#### Returns

`Promise`&lt;[`EcnImpactResult`](/api/rx-plugin-bom/interfaces/EcnImpactResult.md)&gt;

---

### expandBom() \{#expandbom\}

```ts
expandBom(
   context,
   target,
   options?
): Promise<ExpansionResult>;
```

Defined in: [packages/rx-plugin-bom/src/plugin.ts:284](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/plugin.ts#L284)

多级展开（下钻，US-510 阶段 A）：返回各级子件、层级与路径，预算触顶带 `truncated`。

#### Parameters

| Parameter  | Type                                                                      |
| ---------- | ------------------------------------------------------------------------- |
| `context`  | [`ResolutionContext`](/api/rx-plugin-bom/interfaces/ResolutionContext.md) |
| `target`   | [`ResolveTarget`](/api/rx-plugin-bom/interfaces/ResolveTarget.md)         |
| `options?` | [`ExpansionOptions`](/api/rx-plugin-bom/interfaces/ExpansionOptions.md)   |

#### Returns

`Promise`&lt;[`ExpansionResult`](/api/rx-plugin-bom/interfaces/ExpansionResult.md)&gt;

---

### expandInstance() \{#expandinstance\}

```ts
expandInstance(rootId, options?): Promise<BomInstanceTreeResult>;
```

Defined in: [packages/rx-plugin-bom/src/plugin.ts:227](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/plugin.ts#L227)

按实际安装事实展开实例；省略时点时返回全部安装历史。

#### Parameters

| Parameter  | Type                                                                                  |
| ---------- | ------------------------------------------------------------------------------------- |
| `rootId`   | `string`                                                                              |
| `options?` | [`BomInstanceQueryOptions`](/api/rx-plugin-bom/interfaces/BomInstanceQueryOptions.md) |

#### Returns

`Promise`&lt;[`BomInstanceTreeResult`](/api/rx-plugin-bom/interfaces/BomInstanceTreeResult.md)&gt;

---

### explodeBom() \{#explodebom\}

```ts
explodeBom(
   context,
   target,
   options
): Promise<ExplosionResult>;
```

Defined in: [packages/rx-plugin-bom/src/plugin.ts:299](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/plugin.ts#L299)

七步数量展开（US-511 阶段 A/B1/C）：虚拟件穿透、损耗与换算后的需求行，
预算触顶带 `truncated`；数量语义违约整次拒绝。

#### Parameters

| Parameter | Type                                                                      |
| --------- | ------------------------------------------------------------------------- |
| `context` | [`ResolutionContext`](/api/rx-plugin-bom/interfaces/ResolutionContext.md) |
| `target`  | [`ResolveTarget`](/api/rx-plugin-bom/interfaces/ResolveTarget.md)         |
| `options` | [`ExplosionOptions`](/api/rx-plugin-bom/interfaces/ExplosionOptions.md)   |

#### Returns

`Promise`&lt;[`ExplosionResult`](/api/rx-plugin-bom/interfaces/ExplosionResult.md)&gt;

---

### exportBom() \{#exportbom\}

```ts
exportBom(
   context,
   target,
   options?
): Promise<BomExportPayload>;
```

Defined in: [packages/rx-plugin-bom/src/plugin.ts:251](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/plugin.ts#L251)

在一致快照中导出完整结构、数量与主数据（US-521）。

#### Parameters

| Parameter  | Type                                                                      |
| ---------- | ------------------------------------------------------------------------- |
| `context`  | [`ResolutionContext`](/api/rx-plugin-bom/interfaces/ResolutionContext.md) |
| `target`   | [`ResolveTarget`](/api/rx-plugin-bom/interfaces/ResolveTarget.md)         |
| `options?` | [`ExplosionOptions`](/api/rx-plugin-bom/interfaces/ExplosionOptions.md)   |

#### Returns

`Promise`&lt;[`BomExportPayload`](/api/rx-plugin-bom/interfaces/BomExportPayload.md)&gt;

---

### filterByAttr() \{#filterbyattr\}

```ts
filterByAttr(appliesTo, filters): Promise<Record<string, unknown>[]>;
```

Defined in: [packages/rx-plugin-bom/src/plugin.ts:261](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/plugin.ts#L261)

按属性声明的类型过滤扩展值；缺字段与 null 使用一致语义（US-519）。

#### Parameters

| Parameter   | Type                                                                            |
| ----------- | ------------------------------------------------------------------------------- |
| `appliesTo` | `"bom_line_occurrence"` \| `"bom_header"` \| `"item"`                           |
| `filters`   | [`ExtAttrQueryFilter`](/api/rx-plugin-bom/type-aliases/ExtAttrQueryFilter.md)[] |

#### Returns

`Promise`&lt;`Record`&lt;`string`, `unknown`&gt;[]&gt;

---

### importBomDraft() \{#importbomdraft\}

```ts
importBomDraft(payload): Promise<BomImportResult>;
```

Defined in: [packages/rx-plugin-bom/src/plugin.ts:256](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/plugin.ts#L256)

整批原子导入草稿，逐行返回诊断；发布由调用方显式执行（US-521）。

#### Parameters

| Parameter | Type      |
| --------- | --------- |
| `payload` | `unknown` |

#### Returns

`Promise`&lt;[`BomImportResult`](/api/rx-plugin-bom/interfaces/BomImportResult.md)&gt;

---

### install() \{#install\}

```ts
install(scope): Promise<void>;
```

Defined in: [packages/rx-plugin-bom/src/plugin.ts:336](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/plugin.ts#L336)

安装插件。

#### Parameters

| Parameter | Type                                                     | Description                                                           |
| --------- | -------------------------------------------------------- | --------------------------------------------------------------------- |
| `scope`   | [`LifecycleScope`](/api/utils/classes/LifecycleScope.md) | 本次连接纪元的插件激活作用域；一次 `acquire()` 只包一步可能抛错的获取 |

#### Returns

`Promise`&lt;`void`&gt;

#### Remarks

抛错（含 `Promise` reject）视为安装失败：宿主会先把**已经登记进 `scope` 的部分**
逆序释放掉，再把原错误传播给 `connect()`。回滚期间的清理错误只记日志，不会盖掉安装错误。

实现方不写形参不破坏契约——`install()` 与 `install(scope)` 同样满足本接口。

#### Implementation of

[`IAiaoRxPlugin`](/api/rx/interfaces/IAiaoRxPlugin.md).[`install`](/api/rx/interfaces/IAiaoRxPlugin.md#install)

---

### loadHistory() \{#loadhistory\}

```ts
loadHistory(batch): Promise<void>;
```

Defined in: [packages/rx-plugin-bom/src/plugin.ts:246](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/plugin.ts#L246)

历史装载：一次事务写入已发布修订 / 头 / 行（US-508 AC#13/#14/#18）。

#### Parameters

| Parameter | Type                                                                      |
| --------- | ------------------------------------------------------------------------- |
| `batch`   | [`HistoryBatchInput`](/api/rx-plugin-bom/interfaces/HistoryBatchInput.md) |

#### Returns

`Promise`&lt;`void`&gt;

---

### resolve() \{#resolve\}

```ts
resolve(context, target): Promise<ResolutionResult>;
```

Defined in: [packages/rx-plugin-bom/src/plugin.ts:222](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/plugin.ts#L222)

按显式解析上下文解析出唯一一份有效行集（US-508）。

#### Parameters

| Parameter | Type                                                                      |
| --------- | ------------------------------------------------------------------------- |
| `context` | [`ResolutionContext`](/api/rx-plugin-bom/interfaces/ResolutionContext.md) |
| `target`  | [`ResolveTarget`](/api/rx-plugin-bom/interfaces/ResolveTarget.md)         |

#### Returns

`Promise`&lt;[`ResolutionResult`](/api/rx-plugin-bom/interfaces/ResolutionResult.md)&gt;

---

### rollupCost() \{#rollupcost\}

```ts
rollupCost(
   context,
   target,
   options?
): Promise<CostRollupResult>;
```

Defined in: [packages/rx-plugin-bom/src/plugin.ts:307](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/plugin.ts#L307)

成本卷算（US-514）：拓扑逆序单遍，材料 + 加工 + 制费 − 副产抵减，逐层明细可展开；
缺成本/缺费率/币种不符/环/unresolved 即拒绝，不以 0 兜底。

#### Parameters

| Parameter                | Type                                                                                                                                                                           |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `context`                | [`CostRollupContext`](/api/rx-plugin-bom/interfaces/CostRollupContext.md)                                                                                                      |
| `target`                 | [`ResolveTarget`](/api/rx-plugin-bom/interfaces/ResolveTarget.md)                                                                                                              |
| `options?`               | \{ `batchQty?`: \{ `uom`: `string`; `value`: `string`; \}; `budgets?`: [`CostRollupBudgets`](/api/rx-plugin-bom/interfaces/CostRollupBudgets.md); `signal?`: `AbortSignal`; \} |
| `options.batchQty?`      | \{ `uom`: `string`; `value`: `string`; \}                                                                                                                                      |
| `options.batchQty.uom`   | `string`                                                                                                                                                                       |
| `options.batchQty.value` | `string`                                                                                                                                                                       |
| `options.budgets?`       | [`CostRollupBudgets`](/api/rx-plugin-bom/interfaces/CostRollupBudgets.md)                                                                                                      |
| `options.signal?`        | `AbortSignal`                                                                                                                                                                  |

#### Returns

`Promise`&lt;[`CostRollupResult`](/api/rx-plugin-bom/interfaces/CostRollupResult.md)&gt;

---

### watchView() \{#watchview\}

```ts
watchView(input): Observable<BomViewSnapshot>;
```

Defined in: [packages/rx-plugin-bom/src/plugin.ts:270](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/plugin.ts#L270)

订阅显式输入的结构、数量与显示信息，随真实实体事件更新。

#### Parameters

| Parameter | Type                                                            | Description                                                |
| --------- | --------------------------------------------------------------- | ---------------------------------------------------------- |
| `input`   | [`BomViewInput`](/api/rx-plugin-bom/interfaces/BomViewInput.md) | 当前数据库中的完整解析上下文、目标、计划量、预算与公式参数 |

#### Returns

`Observable`&lt;[`BomViewSnapshot`](/api/rx-plugin-bom/interfaces/BomViewSnapshot.md)&gt;

同一读取快照的派生数据及后台刷新标记

---

### whereUsed() \{#whereused\}

```ts
whereUsed(
   context,
   target,
   options?
): Promise<ExpansionResult>;
```

Defined in: [packages/rx-plugin-bom/src/plugin.ts:291](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/plugin.ts#L291)

where-used 反查（US-510 阶段 A）：返回使用给定子件的父件与路径，预算触顶带 `truncated`。

#### Parameters

| Parameter  | Type                                                                      |
| ---------- | ------------------------------------------------------------------------- |
| `context`  | [`ResolutionContext`](/api/rx-plugin-bom/interfaces/ResolutionContext.md) |
| `target`   | [`WhereUsedTarget`](/api/rx-plugin-bom/interfaces/WhereUsedTarget.md)     |
| `options?` | [`ExpansionOptions`](/api/rx-plugin-bom/interfaces/ExpansionOptions.md)   |

#### Returns

`Promise`&lt;[`ExpansionResult`](/api/rx-plugin-bom/interfaces/ExpansionResult.md)&gt;

---

### whereUsedInstance() \{#whereusedinstance\}

```ts
whereUsedInstance(target, options?): Promise<BomInstanceTraceResult>;
```

Defined in: [packages/rx-plugin-bom/src/plugin.ts:234](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/plugin.ts#L234)

按实际序列号、批次或修订反查命中记录及其整机路径。

#### Parameters

| Parameter  | Type                                                                                  |
| ---------- | ------------------------------------------------------------------------------------- |
| `target`   | [`BomInstanceTraceTarget`](/api/rx-plugin-bom/interfaces/BomInstanceTraceTarget.md)   |
| `options?` | [`BomInstanceQueryOptions`](/api/rx-plugin-bom/interfaces/BomInstanceQueryOptions.md) |

#### Returns

`Promise`&lt;[`BomInstanceTraceResult`](/api/rx-plugin-bom/interfaces/BomInstanceTraceResult.md)&gt;
