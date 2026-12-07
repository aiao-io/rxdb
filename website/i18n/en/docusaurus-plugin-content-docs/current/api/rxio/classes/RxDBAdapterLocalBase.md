# RxDBAdapterLocalBase

Defined in: [rxio/src/rxio-adapter.ts:427](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L427)

数据库适配器基类（本地）

## Extends

- [`RxDBAdapterBase`](/api/rxio/classes/RxDBAdapterBase.md)

## Extended by

- [`LocalRxDBChangeRepository`](/api/rxio/interfaces/LocalRxDBChangeRepository.md)
- [`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md)
- [`RxDBAdapterPGlite`](/api/rxio-adapter-pglite/classes/RxDBAdapterPGlite.md)
- [`RxDBAdapterSqliteBase`](/api/rxio-adapter-sqlite/interfaces/RxDBAdapterSqliteBase.md)
- [`RxDBAdapterSqliteBase`](/api/rxio-adapter-sqlite-core/classes/RxDBAdapterSqliteBase.md)
- [`RxDBAdapterSqliteBase`](/api/rxio-adapter-sqlite-wasm/interfaces/RxDBAdapterSqliteBase.md)

## Constructors

### Constructor

```ts
new RxDBAdapterLocalBase(rxdb): RxDBAdapterLocalBase;
```

Defined in: [rxio/src/rxio-adapter.ts:383](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L383)

#### Parameters

| Parameter | Type                                |
| --------- | ----------------------------------- |
| `rxdb`    | [`RxDB`](/api/rxio/classes/RxDB.md) |

#### Returns

`RxDBAdapterLocalBase`

#### Inherited from

[`RxDBAdapterBase`](/api/rxio/classes/RxDBAdapterBase.md).[`constructor`](/api/rxio/classes/RxDBAdapterBase.md#constructor)

## Properties

### repository\_cache \{#repository_cache\}

```ts
protected readonly repository_cache: Map<EntityType, RepositoryInstance<EntityType>>;
```

Defined in: [rxio/src/rxio-adapter.ts:381](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L381)

#### Inherited from

[`RxDBAdapterBase`](/api/rxio/classes/RxDBAdapterBase.md).[`repository_cache`](/api/rxio/classes/RxDBAdapterBase.md#repository_cache)

---

### repository\_map \{#repository_map\}

```ts
protected readonly repository_map: Map<string, AdapterRepositoryConstructor<RxDBAdapterLocalBase, RepositoryInstance<EntityType>>>;
```

Defined in: [rxio/src/rxio-adapter.ts:380](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L380)

#### Inherited from

[`RxDBAdapterBase`](/api/rxio/classes/RxDBAdapterBase.md).[`repository_map`](/api/rxio/classes/RxDBAdapterBase.md#repository_map)

---

### rxdb \{#rxdb\}

```ts
readonly rxdb: RxDB;
```

Defined in: [rxio/src/rxio-adapter.ts:383](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L383)

#### Inherited from

[`RxDBAdapterBase`](/api/rxio/classes/RxDBAdapterBase.md).[`rxdb`](/api/rxio/classes/RxDBAdapterBase.md#rxdb)

## Accessors

### tableSet \{#tableset\}

#### Get Signature

```ts
get tableSet(): WorktreeTableSet;
```

Defined in: [rxio/src/rxio-adapter.ts:483](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L483)

本实例挂的那一套业务表（US-314 库内影子表）

##### Remarks

存在 RxDB 实例上（[RxDB.worktreeTableSet](/api/rxio/classes/RxDB.md#worktreetableset-1)），这里只是转读：一个实例同一时刻只挂一套表，
适配器再存一份就是第二份真相。读写业务表的 SQL 都按它解析物理名；系统表、QueryCache 这类没有副本的实体
无论挂哪一套都落主表集。

##### Returns

[`WorktreeTableSet`](/api/rxio/classes/WorktreeTableSet.md)

---

### workingTreeCaptureHook \{#workingtreecapturehook\}

#### Get Signature

```ts
get workingTreeCaptureHook():
  | WorkingTreeCaptureHook
  | undefined;
```

Defined in: [rxio/src/rxio-adapter.ts:445](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L445)

**`Internal`**

捕获运行时；未启用提交能力的库上恒为 `undefined`。

##### Returns

\| [`WorkingTreeCaptureHook`](/api/rxio/interfaces/WorkingTreeCaptureHook.md)
\| `undefined`

---

### workingTreeRawWriteContext \{#workingtreerawwritecontext\}

#### Get Signature

```ts
get workingTreeRawWriteContext(): RawWriteContext;
```

Defined in: [rxio/src/rxio-adapter.ts:471](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L471)

**`Internal`**

本适配器当前的 raw 写判定上下文（adapter-contract.md §2）

##### Remarks

`rawQuery?()` 是这张接口上的**可选方法**（见上方 `IRxDBAdapter`），核心包没法像四个挂载点
那样替适配器包住它——判定只能由各适配器自己的 `rawQuery` 实现调用 `gateRawWrite(sql, ctx, …)`。
那句调用要的 `ctx` 由这里交出来，于是六个适配器需要写对的只有「把它转给判定」这一句，
「能力位怎么算」「域从哪来」两个真正容易写歪的问题一次都不会落到它们头上。

能力位直接由**捕获运行时装没装上**决定，不另存一个布尔：运行时只在能力位为真时被装上
（`RxDB.connect()` 读到真、或 `workingTree.enable()` 刚翻开）。再存一份就是第二份真相，
而两份不同步的后果是单向的——门禁以为没开，raw 写全部放行。上下文对象本身在
`setWorkingTreeCaptureHook()` 里与运行时**同一句赋值**建好，不是每次取值新建：取值器在每条
raw 语句上都被调用，而它不含 per-call 状态。两个字段只在那一处一起变，「装了新运行时却
交出绑着旧运行时的闭包」因此不是一种可达状态。

交出去的是**判定入口本身**，不是判定要看的那些东西（域、列集、受信意图）。核心因此不必
复述捕获认什么，也就不存在「拷了一份域出来、插件后续登记的派生索引列只落进其中一份」这类
双份清单——判定自始至终在运行时手上那一份上跑。

##### Returns

[`RawWriteContext`](/api/rxio/type-aliases/RawWriteContext.md)

## Methods

### adoptWorktreeEncryption()? \{#adoptworktreeencryption\}

```ts
adoptWorktreeEncryption?(source): void;
```

Defined in: [rxio/src/rxio-adapter.ts:780](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L780)

沿用主库适配器的密钥环（只读检出位，US-313）。

#### Parameters

| Parameter | Type                                                             | Description                        |
| --------- | ---------------------------------------------------------------- | ---------------------------------- |
| `source`  | [`LocalRxDBAdapter`](/api/rxio/type-aliases/LocalRxDBAdapter.md) | 主库的适配器，与本适配器同一种后端 |

#### Returns

`void`

#### Remarks

信封的 AAD 绑定库名，快照库的密文是主库信封的逐字节拷贝，只有主库的密钥环解得开。
在本适配器第一次连接之前调用。共用的是同一个对象：在快照实例上 `lock()` 也会锁住主库。

---

### bootstrapTransaction() \{#bootstraptransaction\}

```ts
bootstrapTransaction<T>(fun, transactionLog?): Promise<Awaited<ReturnType<T>>>;
```

Defined in: [rxio/src/rxio-adapter.ts:679](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L679)

**`Internal`**

执行 **引导期**（表结构尚未就绪）的事务。

#### Type Parameters

| Type Parameter                                                                                           |
| -------------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`TransactionFun`](/api/rxio/type-aliases/TransactionFun.md) |

#### Parameters

| Parameter         | Type      | Description                                                      |
| ----------------- | --------- | ---------------------------------------------------------------- |
| `fun`             | `T`       | 事务回调函数                                                     |
| `transactionLog?` | `boolean` | 是否写事务日志。默认 `true`；纯 DDL / 元数据引导应显式传 `false` |

#### Returns

`Promise`&lt;`Awaited`&lt;`ReturnType`&lt;`T`&gt;&gt;&gt;

#### Remarks

与 [transaction](#transaction) 的唯一区别是**跳过「引导已完成」就绪门**。适配器的就绪门等的正是
`RxDB.connect()`，而引导期的调用方就在那个 promise 里面 —— 走 [transaction](#transaction) 会等自己，
永久挂起。此时表可能尚未建出，调用方自己负责顺序。

调用方限于两类：`RxDB.connect()` 自身的引导链路（水位线、建表、迁移），以及
**在 `connect()` 内部被安装的插件**（它们的 `install()` 同样跑在那条 promise 里，
见 `@aiao/rxio-plugin-search` 的 FTS 安装）。业务代码一律用 [transaction](#transaction)。

`transactionLog` 必须在这里就能传：引导期的 DDL 不属于任何用户变更，写日志会白白触发
一次分支号读取与全量触发器重建。默认实现直接委托 [transaction](#transaction)，
只有自带就绪门的适配器需要覆写。

---

### canDropStorage()? \{#candropstorage\}

```ts
canDropStorage?(): boolean;
```

Defined in: [rxio/src/rxio-adapter.ts:814](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L814)

按当前配置，[dropStorage](#dropstorage) 删不删得掉这个库（只读检出位建快照库之前问一次，US-313）。

#### Returns

`boolean`

`false` 时 `dropStorage()` 必然拒绝

#### Remarks

只看配置、不碰存储。建快照之前没有别的办法知道：先删一次来试，删的是还没验明身份的库，
快照工厂配错、指到主库存储时那就是主库。而建得出却删不掉的快照库，关闭时抛错，之后每次回收都报错。

---

### checkEntityConstraints()? \{#checkentityconstraints\}

```ts
checkEntityConstraints ? EntityTypes : Promise<void>;
```

Defined in: [rxio/src/rxio-adapter.ts:737](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L737)

只读漂移检查：实体元数据声明的存储约束与库里的实际约束不一致时抛
[RxDBConstraintDriftError](/api/rxio/classes/RxDBConstraintDriftError.md)，列出缺失与多余的约束名（US-030 AC#10）。

#### Parameters

| Parameter     | Type                                                   |
| ------------- | ------------------------------------------------------ |
| `EntityTypes` | [`EntityType`](/api/rxio/type-aliases/EntityType.md)[] |

#### Returns

`Promise`&lt;`void`&gt;

#### Remarks

与 [RxDBAdapterLocalBase.reconcileEntityIndexes](#reconcileentityindexes) 同一时机调用（用户迁移与
缺表补建之后），但**只读、不自动补建**——补建由用户写进 `migrations`。
比对只纳入 `ck_` CHECK、`uq_` 条件唯一索引、`ex_` 区间排他三类对象。

缺席是契约允许的形态（与 `reconcileEntityIndexes` 一致）；但实体声明了
`checks` / 条件唯一 `where` / `exclusions` 而适配器没有本方法时，`connect()` 按
US-030 AC#6 报不支持，不做静默降级。

---

### completeBootstrap() \{#completebootstrap\}

```ts
completeBootstrap(): void;
```

Defined in: [rxio/src/rxio-adapter.ts:715](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L715)

**`Internal`**

关闭**引导窗**：`RxDB.connect()` 完成建表后调用一次。

#### Returns

`void`

#### Remarks

自带就绪门的适配器（SQLite family / PGlite）在引导窗内让 `query()` / `rawQuery()` /
`createTables()` 跳过就绪门 —— 那道门等的正是尚未 settle 的 `RxDB.connect()`。
本方法把状态翻到 `ready`，此后所有入口一律走正常的就绪等待。
没有就绪门的 adapter 保持默认的 no-op 实现。

---

### createTables() \{#createtables\}

```ts
abstract createTables(EntityTypes, entities?): Promise<boolean>;
```

Defined in: [rxio/src/rxio-adapter.ts:719](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L719)

#### Parameters

| Parameter     | Type                                                   |
| ------------- | ------------------------------------------------------ |
| `EntityTypes` | [`EntityType`](/api/rxio/type-aliases/EntityType.md)[] |
| `entities?`   | `any`[]                                                |

#### Returns

`Promise`&lt;`boolean`&gt;

---

### createWorktreeTableSet()? \{#createworktreetableset\}

```ts
createWorktreeTableSet ? (executor, tableSet, seed) : Promise<void>;
```

Defined in: [rxio/src/rxio-adapter.ts:828](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L828)

在调用方的事务里建一套可写检出位的表并播种（US-314 B1.5）。

#### Parameters

| Parameter  | Type                                                                   | Description                                                                                |
| ---------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `executor` | [`TransactionExecutor`](/api/rxio/interfaces/TransactionExecutor.md)   | 主库上一个事务的执行器；建表、复制、增量、挂触发器都在这一笔里，打开流程在同一笔里写持有键 |
| `tableSet` | [`WorktreeTableSet`](/api/rxio/classes/WorktreeTableSet.md)            | 要建的表集，不能是主表集；成员必须记变更日志                                               |
| `seed`     | [`WorktreeTableSetSeed`](/api/rxio/interfaces/WorktreeTableSetSeed.md) | 持有分支与要叠上的增量                                                                     |

#### Returns

`Promise`&lt;`void`&gt;

#### Remarks

主表集的行原样复制（存储形态，不解密）、自增序列对齐、叠上增量，都不记变更日志、不派发事件；
最后把成员表的变更触发器挂到持有分支。与 [RxDBAdapterLocalBase.readWorktreeSnapshotPage](#readworktreesnapshotpage) 同属可选能力槽位：
缺席时工作树插件打开可写检出位报不支持。

---

### deleteByIds() \{#deletebyids\}

```ts
abstract deleteByIds(entityName, ids): Observable<void>;
```

Defined in: [rxio/src/rxio-adapter.ts:931](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L931)

按 ID 列表批量删除（QueryCache 专用）

用于清理本地缓存中已被远程删除的数据。

#### Parameters

| Parameter    | Type       | Description      |
| ------------ | ---------- | ---------------- |
| `entityName` | `string`   | 实体名称         |
| `ids`        | `string`[] | 要删除的 ID 列表 |

#### Returns

`Observable`&lt;`void`&gt;

`Observable<void>`

#### Example

```typescript
adapter.deleteByIds('Product', ['p1', 'p2']).subscribe();
```

---

### dropStorage()? \{#dropstorage\}

```ts
dropStorage?(): Promise<void>;
```

Defined in: [rxio/src/rxio-adapter.ts:803](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L803)

永久删除本适配器这个库的持久存储（只读检出位回收快照库，US-313）。

#### Returns

`Promise`&lt;`void`&gt;

#### Throws

本适配器还连着时抛错：先断开，再删

#### Remarks

存储位置与连接时同一套推导（`rxdb.config.dbName` 加适配器选项），库不存在时什么都不做。
内存库断开即无，这里也是空操作。删掉的东西找不回来：调用方要先确认没有别的上下文还在用这个库。

---

### dropWorktreeTableSet()? \{#dropworktreetableset\}

```ts
dropWorktreeTableSet ? (executor, tableSet) : Promise<void>;
```

Defined in: [rxio/src/rxio-adapter.ts:843](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L843)

在调用方的事务里删掉一套可写检出位的表（US-314 B1.5）。

#### Parameters

| Parameter  | Type                                                                 | Description                                                  |
| ---------- | -------------------------------------------------------------------- | ------------------------------------------------------------ |
| `executor` | [`TransactionExecutor`](/api/rxio/interfaces/TransactionExecutor.md) | 主库上一个事务的执行器；关闭流程在同一笔里放持有键、删登记行 |
| `tableSet` | [`WorktreeTableSet`](/api/rxio/classes/WorktreeTableSet.md)          | 要删的表集，不能是主表集                                     |

#### Returns

`Promise`&lt;`void`&gt;

#### Remarks

按库里的目录找这套表，建到一半的、成员已从配置里移除的也一并删掉，可重入；删表引起的级联删除不记进变更日志。

---

### getMetadataByIds() \{#getmetadatabyids\}

```ts
abstract getMetadataByIds(entityName, ids): Observable<Map<string, string>>;
```

Defined in: [rxio/src/rxio-adapter.ts:899](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L899)

获取指定 ID 列表的元数据（QueryCache 专用）

用于本地缓存新鲜度检查，返回 ID → updatedAt 映射。

#### Parameters

| Parameter    | Type       | Description  |
| ------------ | ---------- | ------------ |
| `entityName` | `string`   | 实体名称     |
| `ids`        | `string`[] | 实体 ID 列表 |

#### Returns

`Observable`&lt;`Map`&lt;`string`, `string`&gt;&gt;

`Observable<Map<string, string>>` - ID → updatedAt 映射

#### Example

```typescript
adapter.getMetadataByIds('Product', ['p1', 'p2']).subscribe(map => {
  // map: Map `{ 'p1' => '2026-01-12T10:00:00Z', 'p2' => '2026-01-12T09:30:00Z' }`
});
```

---

### getRepository() \{#getrepository\}

```ts
abstract getRepository<T, RT>(EntityType): RT;
```

Defined in: [rxio/src/rxio-adapter.ts:385](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L385)

#### Type Parameters

| Type Parameter                                                                                                | Default type                                                    |
| ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| <a id="type-parameter-t-1"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md)            | -                                                               |
| <a id="type-parameter-rt"></a> `RT` _extends_ [`IRepository`](/api/rxio/interfaces/IRepository.md)&lt;`T`&gt; | [`IRepository`](/api/rxio/interfaces/IRepository.md)&lt;`T`&gt; |

#### Parameters

| Parameter    | Type |
| ------------ | ---- |
| `EntityType` | `T`  |

#### Returns

`RT`

#### Inherited from

[`RxDBAdapterBase`](/api/rxio/classes/RxDBAdapterBase.md).[`getRepository`](/api/rxio/classes/RxDBAdapterBase.md#getrepository)

---

### getRxDBChangeSequence() \{#getrxdbchangesequence\}

```ts
abstract getRxDBChangeSequence(): Promise<number>;
```

Defined in: [rxio/src/rxio-adapter.ts:860](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L860)

#### Returns

`Promise`&lt;`number`&gt;

---

### importWorktreeSnapshot()? \{#importworktreesnapshot\}

```ts
importWorktreeSnapshot ? snapshot : Promise<void>;
```

Defined in: [rxio/src/rxio-adapter.ts:769](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L769)

把主库读出的行与增量写进本适配器的库（只读检出位建快照，US-313）。

#### Parameters

| Parameter  | Type                                                                       | Description                |
| ---------- | -------------------------------------------------------------------------- | -------------------------- |
| `snapshot` | [`WorktreeSnapshotImport`](/api/rxio/interfaces/WorktreeSnapshotImport.md) | 要复制的表与叠在上面的增量 |

#### Returns

`Promise`&lt;`void`&gt;

#### Remarks

一个事务：先原样插入每张表的行，再应用增量。不解密也不加密，加密列的值必须已是信封，
遇到明文直接抛；不派发事件、不进实体缓存。装着捕获运行时的库上拒绝：快照写不进受信写矩阵。

---

### isEncryptedAtRest()? \{#isencryptedatrest\}

```ts
isEncryptedAtRest ? value : boolean;
```

Defined in: [rxio/src/rxio-adapter.ts:538](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L538)

判定一个落库值是否已处于「加密后的 at-rest 形态」（FR-038）。

#### Parameters

| Parameter | Type      | Description                                            |
| --------- | --------- | ------------------------------------------------------ |
| `value`   | `unknown` | 落库列里的值；调用方保证它既非 `null` 也非 `undefined` |

#### Returns

`boolean`

是加密后的落库形态时为 `true`

#### Remarks

**缺席是契约允许的形态**，与 [RxDBAdapterLocalBase.reconcileEntityIndexes](#reconcileentityindexes) 同一
口径：不支持列加密的适配器不实现它。缺席**不等于放行**——调用方（提交写路径）拿不到
判定器却确实有加密列要判时，fail-closed 地抛错，而不是跳过检查。

声明在这里、实现留给适配器，是因为权威判定器是 `@aiao/rxio-adapter-encrypted` 的
`isEnvelope`，而 `@aiao/rxio` **不能**依赖它：后者 peer-depend 前者，依赖方向是反的。
一个 `PropertyType.string` 的加密列，明文与密文都是字符串，核心自己猜形状等于装一个
会看走眼的门卫。

与 [RxDBAdapterLocalBase.setWorkingTreeCaptureHook](#setworkingtreecapturehook) 同属「可选能力槽位」：核心
只声明位置与语义，不替六个后端决定有没有。

---

### isTableExisted() \{#istableexisted\}

```ts
abstract isTableExisted(EntityType): Promise<boolean>;
```

Defined in: [rxio/src/rxio-adapter.ts:589](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L589)

#### Parameters

| Parameter    | Type                                                 |
| ------------ | ---------------------------------------------------- |
| `EntityType` | [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

#### Returns

`Promise`&lt;`boolean`&gt;

---

### listWorktreeTableSetSuffixes()? \{#listworktreetablesetsuffixes\}

```ts
listWorktreeTableSetSuffixes ? executor : Promise<readonly string[]>;
```

Defined in: [rxio/src/rxio-adapter.ts:856](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L856)

按库里的目录列出现存的可写检出位表集（US-314 B2.6）。

#### Parameters

| Parameter  | Type                                                                 | Description  |
| ---------- | -------------------------------------------------------------------- | ------------ |
| `executor` | [`TransactionExecutor`](/api/rxio/interfaces/TransactionExecutor.md) | 调用方的事务 |

#### Returns

`Promise`&lt;readonly `string`[]&gt;

表集后缀（[WorktreeTableSet.isSuffix](/api/rxio/classes/WorktreeTableSet.md#issuffix) 的形状），排好序、不重复

#### Remarks

孤儿回收要知道哪些表集还在，包括登记行已经没了的，所以按目录找、不按登记表。物理名的形状归适配器（SQLite 系认表名末尾、
PGlite 认 schema 名末尾）；配置里实体的主表恰好长成后缀的形状时不算，删它就是删主表。
与 [RxDBAdapterLocalBase.createWorktreeTableSet](#createworktreetableset) 同属可写检出位的可选能力槽位。

---

### mergeChanges() \{#mergechanges\}

```ts
abstract mergeChanges(
   actions,
   localChanges?,
   disableTriggers?
): Promise<number | void>;
```

Defined in: [rxio/src/rxio-adapter.ts:876](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L876)

应用压缩后的变更到本地实体表

实现策略（SQLite）：

1. 将 actions 转换为 SQL 操作
2. 在事务中：
   a) 执行 SQL 操作实体表（INSERT/UPDATE/DELETE）
   b) 批量插入 localChanges 到 RxDBChange 表（用于历史追踪）
3. 发送本地事件通知 UI 更新

#### Parameters

| Parameter          | Type                                                                    | Description                                             |
| ------------------ | ----------------------------------------------------------------------- | ------------------------------------------------------- |
| `actions`          | [`SwitchVersionActions`](/api/rxio/interfaces/SwitchVersionActions.md)  | 压缩后的变更操作集合（从远程 pull 来的）                |
| `localChanges?`    | `Omit`&lt;[`RxDBChange`](/api/rxio/classes/RxDBChange.md), `"id"`&gt;[] | 需要保存到本地 RxDBChange 表的记录（可选）              |
| `disableTriggers?` | `boolean`                                                               | 是否禁用触发器（用于 pull 等操作，避免创建 RxDBChange） |

#### Returns

`Promise`&lt;`number` \| `void`&gt;

---

### migrateSystemSchema() \{#migratesystemschema\}

```ts
migrateSystemSchema(): Promise<void>;
```

Defined in: [rxio/src/rxio-adapter.ts:585](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L585)

在应用迁移或仓储运行前升级 RxDB 拥有的表。
不需要持久化系统 schema 状态的 adapter 保持默认的 no-op 实现。

#### Returns

`Promise`&lt;`void`&gt;

---

### physicalTableNames() \{#physicaltablenames\}

```ts
physicalTableNames(metadata): readonly string[];
```

Defined in: [rxio/src/rxio-adapter.ts:577](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L577)

一张实体表在本适配器发出的 SQL 里可能被写成的全部名字。

#### Parameters

| Parameter  | Type                                                         | Description                                  |
| ---------- | ------------------------------------------------------------ | -------------------------------------------- |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md) | 实体元数据；答案只由它决定，不读任何实例状态 |

#### Returns

readonly `string`[]

未归一化、不带 schema 限定的物理表名；至少一个

#### Remarks

**命名规则归写表的那一方所有。** 在这条能力之前，
`@aiao/rxio-plugin-working-tree` 的版本化域自己按 `'$'` 把 sqlite 家族的折叠规则重拼了
一遍。抄来的规则不会因为原件改了而报错，它只是开始算错——而算错的后果是单向的：
raw 写门禁认不出某张受版本控制的表，于是**静默放行**一条绕过捕获的写。

默认实现交出逻辑名、一个字都不猜。替后端猜一个「常见」形态（比如把 sqlite 家族的
`namespace$table` 写成默认）只是把抄规则这件事从插件挪到核心，而且从此没有任何一个
后端会因为忘了覆写而被发现——它会一直拿着别人的规则算自己的表名。

**有默认实现而不是 `abstract`**，与 [RxDBAdapterLocalBase.migrateSystemSchema](#migratesystemschema)
同一口径：这是一次对既有基类的扩展，`abstract` 会让仓外每一个自建适配器在升级时直接
编译不过，而它们里面**不折叠命名空间的那一批本来就是对的**。代价是「忘了覆写」与
「确实不需要」在类型上同形；折叠命名空间的后端（sqlite 家族）必须自己覆写。

不带 schema 限定：`"public"."post"` 这种形态在 raw 判定的限定剥离一步里已经被还原成
逻辑名了，这里再登记一遍只是同一个名字的第二种写法。要登记的是**剥不掉**的那一种。

---

### readWorktreeSnapshotPage()? \{#readworktreesnapshotpage\}

```ts
readWorktreeSnapshotPage ? (executor, EntityType, after, limit) : Promise<WorktreeSnapshotPage>;
```

Defined in: [rxio/src/rxio-adapter.ts:753](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L753)

读一页实体表的存储形态（只读检出位建快照，US-313）。

#### Parameters

| Parameter    | Type                                                                                      | Description                                                                                            |
| ------------ | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `executor`   | [`TransactionExecutor`](/api/rxio/interfaces/TransactionExecutor.md)                      | 主库上一个事务的执行器；一份快照的全部页从同一个事务读出，彼此一致                                     |
| `EntityType` | [`EntityType`](/api/rxio/type-aliases/EntityType.md)                                      | 主实例上的实体类                                                                                       |
| `after`      | \| [`WorktreeSnapshotCursor`](/api/rxio/type-aliases/WorktreeSnapshotCursor.md) \| `null` | 上一页的 [WorktreeSnapshotPage.next](/api/rxio/interfaces/WorktreeSnapshotPage.md#next)；`null` 从头读 |
| `limit`      | `number`                                                                                  | 本页最多几行                                                                                           |

#### Returns

`Promise`&lt;[`WorktreeSnapshotPage`](/api/rxio/interfaces/WorktreeSnapshotPage.md)&gt;

一页存储形态的行，加密列保持信封、不解密

#### Remarks

与 [RxDBAdapterLocalBase.importWorktreeSnapshot](#importworktreesnapshot) 成对：页里的行只有同一种适配器认得。
与 [RxDBAdapterLocalBase.isEncryptedAtRest](#isencryptedatrest) 同属可选能力槽位：缺席是契约允许的形态，
工作树插件在这样的后端上打开检出位时报不支持。

---

### reconcileEntityIndexes()? \{#reconcileentityindexes\}

```ts
reconcileEntityIndexes ? EntityTypes : Promise<void>;
```

Defined in: [rxio/src/rxio-adapter.ts:722](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L722)

在用户迁移和缺表补建后幂等收敛实体索引。

#### Parameters

| Parameter     | Type                                                   |
| ------------- | ------------------------------------------------------ |
| `EntityTypes` | [`EntityType`](/api/rxio/type-aliases/EntityType.md)[] |

#### Returns

`Promise`&lt;`void`&gt;

---

### repository() \{#repository\}

```ts
protected repository<RT>(repositoryName, RepositoryClass): void;
```

Defined in: [rxio/src/rxio-adapter.ts:387](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L387)

#### Type Parameters

| Type Parameter                                                                                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-rt-1"></a> `RT` _extends_ [`RepositoryInstance`](/api/rxio/interfaces/RepositoryInstance.md)&lt;[`EntityType`](/api/rxio/type-aliases/EntityType.md)&gt; |

#### Parameters

| Parameter         | Type                                                                                                                         |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `repositoryName`  | `string`                                                                                                                     |
| `RepositoryClass` | [`AdapterRepositoryConstructor`](/api/rxio/type-aliases/AdapterRepositoryConstructor.md)&lt;`RxDBAdapterLocalBase`, `RT`&gt; |

#### Returns

`void`

#### Inherited from

[`RxDBAdapterBase`](/api/rxio/classes/RxDBAdapterBase.md).[`repository`](/api/rxio/classes/RxDBAdapterBase.md#repository)

---

### runInTransaction() \{#runintransaction\}

```ts
runInTransaction<T>(fun, transactionLog?): Promise<Awaited<ReturnType<T>>>;
```

Defined in: [rxio/src/rxio-adapter.ts:700](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L700)

新开一个事务，**或者**复用调用方已经在的那个。

#### Type Parameters

| Type Parameter                                                                                             |
| ---------------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t-2"></a> `T` _extends_ [`TransactionFun`](/api/rxio/type-aliases/TransactionFun.md) |

#### Parameters

| Parameter         | Type      | Description                         |
| ----------------- | --------- | ----------------------------------- |
| `fun`             | `T`       | 事务工作，参数是本次事务的 executor |
| `transactionLog?` | `boolean` | 是否写事务日志                      |

#### Returns

`Promise`&lt;`Awaited`&lt;`ReturnType`&lt;`T`&gt;&gt;&gt;

`fun` 的返回值

#### Remarks

与 [transaction](#transaction) 的差别不在这个方法体里，而在 `this` 是谁：真实适配器上两者同义，
都新开一个排队事务；而事务内的调用方拿到的是 executor 门面，门面把本方法特判成
`executor.run()`——复用当前事务且**绝不重新入队**。SQLite family 与 PGlite 各自的覆写只是
在这一句前面加了断连 / 只读断言，语义与此处逐字相同。

捕获运行时要写工作树行就必须有一个 executor，而「该新开还是该复用」只有调用宿主知道。
直接调 `transaction()` 的话，事务内的那一半调用会去排队等一个自己正占着的槽位——表现为
永久挂起而不是报错。

---

### sealWorktreeReadOnly()? \{#sealworktreereadonly\}

```ts
sealWorktreeReadOnly?(): Promise<void>;
```

Defined in: [rxio/src/rxio-adapter.ts:792](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L792)

把本适配器的库封成只读（只读检出位，US-313）：此后的写语句在引擎层被拒。

#### Returns

`Promise`&lt;`void`&gt;

#### Remarks

兜住绕过核心写入口、直接打到适配器的写。SQLite 系是 `PRAGMA query_only`，PGlite 是只读事务。

封印是连接（PGlite 是每个事务）上的状态，raw 入口上能改它的会话设置由只读钩子拒掉；
经执行器下发的语句（`adapter.transaction(executor => executor.query(…))`）是适配器自己的通道，
封印本身就是从这里落下的，也就拦不住从这里解开——只读检出位防的是误写，不是蓄意改连接配置的代码。

---

### settleRepositoryTransaction() \{#settlerepositorytransaction\}

```ts
protected settleRepositoryTransaction(executor, committed): void;
```

Defined in: [rxio/src/rxio-adapter.ts:934](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L934)

提交或回滚公开仓库的实体状态，必须在交还事务队列之前调用。

#### Parameters

| Parameter   | Type                                                                 |
| ----------- | -------------------------------------------------------------------- |
| `executor`  | [`TransactionExecutor`](/api/rxio/interfaces/TransactionExecutor.md) |
| `committed` | `boolean`                                                            |

#### Returns

`void`

---

### setWorkingTreeCaptureHook() \{#setworkingtreecapturehook\}

```ts
setWorkingTreeCaptureHook(hook): void;
```

Defined in: [rxio/src/rxio-adapter.ts:504](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L504)

**`Internal`**

装上或卸下捕获运行时（adapter-contract.md §1 的四个挂载点）。

#### Parameters

| Parameter | Type                                                                                         | Description                              |
| --------- | -------------------------------------------------------------------------------------------- | ---------------------------------------- |
| `hook`    | \| [`WorkingTreeCaptureHook`](/api/rxio/interfaces/WorkingTreeCaptureHook.md) \| `undefined` | 接管四个挂载点的运行时；`undefined` 卸载 |

#### Returns

`void`

#### Remarks

挂载装在**这里**而不是让六个适配器各自在自己的 `transaction()` 里插一句：少写一次、
写晚一次（在业务写之后才校验 token）都没有任何东西能发现，而那正是 §2「判定实现只有
一份」要排除的形态。

调用方是 `RxDB.connect()`（确认能力位为真之后）与 `workingTree.enable()`（翻位成功
之后）。未启用的库上一次都不会被调用，于是四个写原语连一层转发都没有。

幂等：已经装过就先卸下再装，不会叠成两层。

---

### switchBranch() \{#switchbranch\}

```ts
abstract switchBranch(options): Promise<void>;
```

Defined in: [rxio/src/rxio-adapter.ts:858](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L858)

#### Parameters

| Parameter | Type                                                                 |
| --------- | -------------------------------------------------------------------- |
| `options` | [`SwitchBranchOptions`](/api/rxio/interfaces/SwitchBranchOptions.md) |

#### Returns

`Promise`&lt;`void`&gt;

---

### transaction() \{#transaction\}

#### Call Signature

```ts
abstract transaction<T>(fun, transactionLog?): Promise<Awaited<ReturnType<T>>>;
```

Defined in: [rxio/src/rxio-adapter.ts:623](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L623)

通过执行器在同一事务内读写。

##### Type Parameters

| Type Parameter                                                                                             |
| ---------------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t-3"></a> `T` _extends_ [`TransactionFun`](/api/rxio/type-aliases/TransactionFun.md) |

##### Parameters

| Parameter         | Type      | Description            |
| ----------------- | --------- | ---------------------- |
| `fun`             | `T`       | 持有本事务执行器的回调 |
| `transactionLog?` | `boolean` | 是否记录事务日志       |

##### Returns

`Promise`&lt;`Awaited`&lt;`ReturnType`&lt;`T`&gt;&gt;&gt;

回调结果

##### Remarks

未持有执行器的 `entity.save()` 会重新排队。事务回调里等待它会等待自己，事务无法结束。
事务内请使用 [TransactionExecutor.getRepository](/api/rxio/interfaces/TransactionExecutor.md#getrepository)；实体实例的保存入口见 [EntityBase.save](/api/rxio/classes/EntityBase.md#save)。

##### Examples

```ts
// ✅ 经执行器取得仓储，所有读写属于本事务。
await adapter.transaction(async executor => {
  const repository = executor.getRepository(Note);
  const note = adapter.rxdb.entityManager.instantiate(Note);
  note.label = 'ready';
  const created = await repository.create(note);
  await repository.update(created, { label: 'done' });
  await repository.find({ where: { combinator: 'and', rules: [] } });
});
```

```ts
// ❌ 实体实例不持有执行器，save() 重新排队后会等待当前事务结束。
await adapter.transaction(async () => {
  await entity.save();
});
```

#### Call Signature

```ts
abstract transaction(fun, transactionLog?): Promise<unknown>;
```

Defined in: [rxio/src/rxio-adapter.ts:656](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L656)

通过执行器在同一事务内读写。

##### Parameters

| Parameter         | Type                                                         | Description            |
| ----------------- | ------------------------------------------------------------ | ---------------------- |
| `fun`             | [`TransactionFun`](/api/rxio/type-aliases/TransactionFun.md) | 持有本事务执行器的回调 |
| `transactionLog?` | `boolean`                                                    | 是否记录事务日志       |

##### Returns

`Promise`&lt;`unknown`&gt;

回调结果

##### Remarks

未持有执行器的 `entity.save()` 会重新排队。事务回调里等待它会等待自己，事务无法结束。
事务内请使用 [TransactionExecutor.getRepository](/api/rxio/interfaces/TransactionExecutor.md#getrepository)；实体实例的保存入口见 [EntityBase.save](/api/rxio/classes/EntityBase.md#save)。

##### Examples

```ts
// ✅ 经执行器取得仓储，所有读写属于本事务。
await adapter.transaction(async executor => {
  const repository = executor.getRepository(Note);
  const note = adapter.rxdb.entityManager.instantiate(Note);
  note.label = 'ready';
  const created = await repository.create(note);
  await repository.update(created, { label: 'done' });
  await repository.find({ where: { combinator: 'and', rules: [] } });
});
```

```ts
// ❌ 实体实例不持有执行器，save() 重新排队后会等待当前事务结束。
await adapter.transaction(async () => {
  await entity.save();
});
```

---

### transactionalRepository() \{#transactionalrepository\}

```ts
protected transactionalRepository<T, R>(EntityType, repository): R;
```

Defined in: [rxio/src/rxio-adapter.ts:939](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L939)

将公开仓库的整次操作放进事务，执行器创建仓库时不调用本方法。

#### Type Parameters

| Type Parameter                                                                                     |
| -------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t-4"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |
| <a id="type-parameter-r"></a> `R` _extends_ `object`                                               |

#### Parameters

| Parameter    | Type |
| ------------ | ---- |
| `EntityType` | `T`  |
| `repository` | `R`  |

#### Returns

`R`

---

### upsertMany() \{#upsertmany\}

```ts
abstract upsertMany<T>(entityName, data): Observable<void>;
```

Defined in: [rxio/src/rxio-adapter.ts:915](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L915)

批量 upsert 数据（QueryCache 专用）

执行 INSERT OR REPLACE 语义，用于缓存远程拉取的数据。

#### Type Parameters

| Type Parameter                      |
| ----------------------------------- |
| <a id="type-parameter-t-5"></a> `T` |

#### Parameters

| Parameter    | Type     | Description      |
| ------------ | -------- | ---------------- |
| `entityName` | `string` | 实体名称         |
| `data`       | `T`[]    | 要写入的数据列表 |

#### Returns

`Observable`&lt;`void`&gt;

`Observable<void>`

#### Example

```typescript
adapter.upsertMany('Product', [product1, product2]).subscribe();
```

---

### worktreeTableSetMounted() \{#worktreetablesetmounted\}

```ts
worktreeTableSetMounted(): void;
```

Defined in: [rxio/src/rxio-adapter.ts:549](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/rxio-adapter.ts#L549)

**`Internal`**

本实例换挂表集之后调用（US-314 B1.4）：清掉本适配器按物理表记的缓存。默认无事可做。

#### Returns

`void`

#### Remarks

由 [RxDB.mountWorktreeTableSet](/api/rxio/classes/RxDB.md#mountworktreetableset) 在换挂的那个事务里调。SQLite 系的行号缓存按物理表记，换了一套表，
同一个行号指的就是另一行。
