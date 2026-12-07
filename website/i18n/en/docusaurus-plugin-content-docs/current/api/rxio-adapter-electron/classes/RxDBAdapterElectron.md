# RxDBAdapterElectron

Defined in: [rxio-adapter-electron/src/RxDBAdapterElectron.ts:30](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-electron/src/RxDBAdapterElectron.ts#L30)

把 RxDB 接到 Electron 应用私有目录里的真实 SQLite 文件上。

## Remarks

数据落在主进程的 `node:sqlite` 连接里，renderer 只通过一条窄传输层发请求，
因此它既拿不到文件系统句柄，也拿不到物理路径（AC#3）。

适配器本身没有自己的查询实现：它复用 [RxDBAdapterSqliteBase](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md) 的全套 SQL、事务
与分支切换逻辑，只把「客户端从哪来」换成了桌面 host。Tauri 侧是同构的另一个类
（`@aiao/rxio-adapter-tauri` 的 `RxDBAdapterTauri`），两者共用同一份线协议与 renderer client。

## Extends

- [`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md)

## Constructors

### Constructor

```ts
new RxDBAdapterElectron(rxdb, options?): RxDBAdapterElectron;
```

Defined in: [rxio-adapter-electron/src/RxDBAdapterElectron.ts:46](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-electron/src/RxDBAdapterElectron.ts#L46)

#### Parameters

| Parameter  | Type                                                                        | Description          |
| ---------- | --------------------------------------------------------------------------- | -------------------- |
| `rxdb`     | [`RxDB`](/api/rxio/classes/RxDB.md)                                         | 绑定的 RxDB 实例     |
| `options?` | [`DesktopOptions`](/api/rxio-adapter-electron/interfaces/DesktopOptions.md) | 传输层与逻辑数据库名 |

#### Returns

`RxDBAdapterElectron`

#### Throws

[RxDBAdapterDesktopError](/api/rxio-adapter-electron/classes/RxDBAdapterDesktopError.md) 逻辑数据库名越出应用作用域时抛 `invalid_database_name`

#### Overrides

`RxDBAdapterSqliteBase.constructor`

## Properties

### clientOwner \{#clientowner\}

```ts
protected readonly clientOwner: string;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:33](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L33)

本适配器在客户端上的持有者键：`createClient()` 里 `init` 时交给客户端，登记监听、断开时交还都带它（US-314 B2.3b）。

#### Remarks

SharedWorker 里只有一个客户端，每个标签页的适配器都连着它；断开时按这个键只交还自己那一份、只摘自己的监听
（[SqliteClientLike.release](/api/rxio-adapter-sqlite-core/interfaces/SqliteClientLike.md#release)）。不共用客户端的后端可以不理它。

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`clientOwner`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#clientowner)

---

### name \{#name\}

```ts
readonly name: string = ADAPTER_NAME;
```

Defined in: [rxio-adapter-electron/src/RxDBAdapterElectron.ts:34](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-electron/src/RxDBAdapterElectron.ts#L34)

适配器名，与 `RxDB.adapter()` 登记时用的键同值；错误消息与 `getAdapter()` 都按它认人

#### Overrides

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`name`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#name)

---

### options \{#options\}

```ts
readonly options: DesktopOptions = {};
```

Defined in: [rxio-adapter-electron/src/RxDBAdapterElectron.ts:48](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-electron/src/RxDBAdapterElectron.ts#L48)

传输层与逻辑数据库名

---

### repository\_cache \{#repository_cache\}

```ts
protected readonly repository_cache: Map<EntityType, RepositoryInstance<EntityType>>;
```

Defined in: [rxio/dist/rxio-adapter.d.ts:351](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/dist/rxio-adapter.d.ts#L351)

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`repository_cache`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#repository_cache)

---

### repository\_map \{#repository_map\}

```ts
protected readonly repository_map: Map<string, AdapterRepositoryConstructor<RxDBAdapterElectron, RepositoryInstance<EntityType>>>;
```

Defined in: [rxio/dist/rxio-adapter.d.ts:350](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/dist/rxio-adapter.d.ts#L350)

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`repository_map`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#repository_map)

---

### rxdb \{#rxdb\}

```ts
readonly rxdb: RxDB;
```

Defined in: [rxio/dist/rxio-adapter.d.ts:349](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/dist/rxio-adapter.d.ts#L349)

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`rxdb`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#rxdb)

## Accessors

### databaseName \{#databasename\}

#### Get Signature

```ts
get databaseName(): string;
```

Defined in: [rxio-adapter-electron/src/RxDBAdapterElectron.ts:37](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-electron/src/RxDBAdapterElectron.ts#L37)

解析出的逻辑数据库名，与 host 侧的物理文件一一对应。

##### Returns

`string`

---

### encryption \{#encryption\}

#### Get Signature

```ts
get encryption(): AdapterEncryptionFacade;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:41](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L41)

##### Returns

[`AdapterEncryptionFacade`](/api/rxio-adapter-sqlite-core/interfaces/AdapterEncryptionFacade.md)

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`encryption`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#encryption)

---

### encryptionContext \{#encryptioncontext\}

#### Get Signature

```ts
get encryptionContext(): EncryptionContext;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:40](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L40)

##### Returns

[`EncryptionContext`](/api/rxio-adapter-sqlite-core/interfaces/EncryptionContext.md)

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`encryptionContext`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#encryptioncontext)

---

### tableSet \{#tableset\}

#### Get Signature

```ts
get tableSet(): WorktreeTableSet;
```

Defined in: [rxio/dist/rxio-adapter.d.ts:413](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/dist/rxio-adapter.d.ts#L413)

本实例挂的那一套业务表（US-314 库内影子表）

##### Remarks

存在 RxDB 实例上（[RxDB.worktreeTableSet](/api/rxio/classes/RxDB.md#worktreetableset-1)），这里只是转读：一个实例同一时刻只挂一套表，
适配器再存一份就是第二份真相。读写业务表的 SQL 都按它解析物理名；系统表、QueryCache 这类没有副本的实体
无论挂哪一套都落主表集。

##### Returns

[`WorktreeTableSet`](/api/rxio/classes/WorktreeTableSet.md)

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`tableSet`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#tableset)

---

### workingTreeCaptureHook \{#workingtreecapturehook\}

#### Get Signature

```ts
get workingTreeCaptureHook():
  | WorkingTreeCaptureHook
  | undefined;
```

Defined in: [rxio/dist/rxio-adapter.d.ts:381](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/dist/rxio-adapter.d.ts#L381)

**`Internal`**

捕获运行时；未启用提交能力的库上恒为 `undefined`。

##### Returns

\| [`WorkingTreeCaptureHook`](/api/rxio/interfaces/WorkingTreeCaptureHook.md)
\| `undefined`

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`workingTreeCaptureHook`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#workingtreecapturehook)

---

### workingTreeRawWriteContext \{#workingtreerawwritecontext\}

#### Get Signature

```ts
get workingTreeRawWriteContext(): RawWriteContext;
```

Defined in: [rxio/dist/rxio-adapter.d.ts:404](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/dist/rxio-adapter.d.ts#L404)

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

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`workingTreeRawWriteContext`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#workingtreerawwritecontext)

## Methods

### addChangeErrorListener() \{#addchangeerrorlistener\}

```ts
addChangeErrorListener(listener): void;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:96](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L96)

订阅变更处理失败。

#### Parameters

| Parameter  | Type                                                                                                   | Description                                                                                                            |
| ---------- | ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| `listener` | [`SqliteChangeErrorListener`](/api/rxio-adapter-sqlite-core/type-aliases/SqliteChangeErrorListener.md) | 收到 [SqliteChangeErrorEvent](/api/rxio-adapter-sqlite-core/interfaces/SqliteChangeErrorEvent.md) 的回调，异常会被隔离 |

#### Returns

`void`

#### Remarks

只要注册了监听器，默认的 `console.error` 降级就交给监听器接管（SQLC-012）。

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`addChangeErrorListener`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#addchangeerrorlistener)

---

### adoptWorktreeEncryption() \{#adoptworktreeencryption\}

```ts
adoptWorktreeEncryption(source): void;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:83](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L83)

沿用主库适配器的密钥环（只读检出位，US-313）。

#### Parameters

| Parameter | Type                                                             | Description            |
| --------- | ---------------------------------------------------------------- | ---------------------- |
| `source`  | [`LocalRxDBAdapter`](/api/rxio/type-aliases/LocalRxDBAdapter.md) | 主库的 SQLite 系适配器 |

#### Returns

`void`

#### Throws

[RxDBAdapterSqliteError](/api/rxio-adapter-wa-sqlite/classes/RxDBAdapterSqliteError.md) `source` 不是 SQLite 系适配器

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`adoptWorktreeEncryption`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#adoptworktreeencryption)

---

### assertDisconnectedForDrop() \{#assertdisconnectedfordrop\}

```ts
protected assertDisconnectedForDrop(): void;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:331](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L331)

`dropStorage()` 的前置守卫：还连着就拒绝（只读检出位回收快照库，US-313）。

#### Returns

`void`

#### Throws

[RxDBAdapterSqliteError](/api/rxio-adapter-wa-sqlite/classes/RxDBAdapterSqliteError.md) 适配器还连着

#### Remarks

`dropStorage()` 落在各个具体适配器上而不是这里：库落在哪（IndexedDB 库名、OPFS 文件名、宿主上的文件）
只有它们知道，基类实现一份会被 Tauri、小程序这些不知道怎么删的子类原样继承。

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`assertDisconnectedForDrop`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#assertdisconnectedfordrop)

---

### backup() \{#backup\}

```ts
backup(sink, options?): Promise<RxDBBackupResult>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:164](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L164)

把整个数据库写成一份可恢复的归档。

#### Parameters

| Parameter  | Type                                                             | Description                            |
| ---------- | ---------------------------------------------------------------- | -------------------------------------- |
| `sink`     | `WritableStream`&lt;`Uint8Array`&lt;`ArrayBufferLike`&gt;&gt;    | 输出流；成功时被 close，失败时被 abort |
| `options?` | [`RxDBBackupOptions`](/api/rxio/interfaces/RxDBBackupOptions.md) | 取消信号与排队时限                     |

#### Returns

`Promise`&lt;[`RxDBBackupResult`](/api/rxio/interfaces/RxDBBackupResult.md)&gt;

结束标记（条目数、字节数、SHA-256）与 manifest；输出流 close 已完成

#### Remarks

归档是逻辑转储：全部结构语句与行字面量，在 adapter 的串行队列里、同一个读事务中取得，所以与某一次
事务提交边界一致，WAL 里已提交的数据都在其中。**整个写出过程都占着数据库**：输出流有背压时，
这段时间内的读写都会排队。在本 adapter 的事务回调里调用会等待自己，直到 `lockTimeoutMs` 后报 `lock_timeout`。

归档包含业务表、系统表、变更历史与 keyring 的密文，加密列保持密文，不需要解锁；
外置文件不在其中（`scope.externalFiles === 'excluded'`）。支持的存储见各 adapter 的 README。

#### Throws

RxDBBackupError `unsupported_combination` / `lock_timeout` / `aborted` / `io_error` / `storage_full`

#### Example

```typescript
const handle = await showSaveFilePicker({ suggestedName: 'notes.rxio-backup' });
const result = await adapter.backup(await handle.createWritable());
console.log(result.sha256);
```

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`backup`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#backup)

---

### backupStorage() \{#backupstorage\}

```ts
protected backupStorage(): SqliteBackupStorage;
```

Defined in: [rxio-adapter-electron/src/RxDBAdapterElectron.ts:101](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-electron/src/RxDBAdapterElectron.ts#L101)

桌面库是应用数据目录里的一个库文件，备份与恢复都按它支持。

#### Returns

[`SqliteBackupStorage`](/api/rxio-adapter-sqlite-core/type-aliases/SqliteBackupStorage.md)

持久化存储后端，`label` 为 `file`

#### Remarks

`storageKey` 用库文件名而不是 `dbName`：配了同一个 `databaseName` 的两个实例打开的是同一个文件，
必须争同一把锁；同名实例恢复到另一个 `databaseName`（新的数据位置）则与原库互不相干。

#### Overrides

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`backupStorage`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#backupstorage)

---

### bootstrapTransaction() \{#bootstraptransaction\}

```ts
bootstrapTransaction<T>(transactionFun, transactionLog?): Promise<Awaited<ReturnType<T>>>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:304](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L304)

**`Internal`**

引导期事务：与 [transaction](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#transaction) 相同，但**跳过就绪门**。

#### Type Parameters

| Type Parameter                                                                                                               |
| ---------------------------------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`TransactionFun`](/api/rxio-adapter-sqlite-core/type-aliases/TransactionFun.md) |

#### Parameters

| Parameter         | Type      | Description                       |
| ----------------- | --------- | --------------------------------- |
| `transactionFun`  | `T`       | 事务工作，参数是当前事务 executor |
| `transactionLog?` | `boolean` | 是否写事务日志                    |

#### Returns

`Promise`&lt;`Awaited`&lt;`ReturnType`&lt;`T`&gt;&gt;&gt;

#### Remarks

仅限 `RxDB.connect()` 的引导链路（水位线、建表、迁移）与本类内部的引导步骤调用 ——
它们本身就跑在 `RxDB.connect()` 的 promise 里，等就绪门就是等自己。

表在这一刻可能尚未建出，顺序由引导链路自己保证。事务体内**不要**调它：门面不改写此方法，
会落到真实适配器上再入队，持槽时二次入队即永久挂起。

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`bootstrapTransaction`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#bootstraptransaction)

---

### cacheRowIdEntity() \{#cacherowidentity\}

```ts
cacheRowIdEntity(rowId, entity): void;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:258](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L258)

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `rowId`   | `bigint` |
| `entity`  | `any`    |

#### Returns

`void`

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`cacheRowIdEntity`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#cacherowidentity)

---

### canDropStorage() \{#candropstorage\}

```ts
canDropStorage(): boolean;
```

Defined in: [rxio-adapter-electron/src/RxDBAdapterElectron.ts:62](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-electron/src/RxDBAdapterElectron.ts#L62)

`dropStorage()` 删不删得掉本库（只读检出位建快照库之前问一次，US-313）。

#### Returns

`boolean`

恒为 `true`：库文件由 host 删；还有会话开着同名库时，host 在删的那一刻拒绝

#### Overrides

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`canDropStorage`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#candropstorage)

---

### checkEntityConstraints() \{#checkentityconstraints\}

```ts
checkEntityConstraints(EntityTypes): Promise<void>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:138](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L138)

只读漂移检查：元数据声明的存储约束与 `sqlite_master` 里的实际对象比对（US-030 AC#10）。

#### Parameters

| Parameter     | Type                                                   |
| ------------- | ------------------------------------------------------ |
| `EntityTypes` | [`EntityType`](/api/rxio/type-aliases/EntityType.md)[] |

#### Returns

`Promise`&lt;`void`&gt;

#### Remarks

由核心在 `RxDB.connect()` 里、`reconcileEntityIndexes` 同一时机调用（用户迁移与
缺表补建之后）。比对 `ck_` CHECK、`uq_` 条件唯一索引、`ex_` 区间排他触发器；
不一致抛 RxDBConstraintDriftError。

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`checkEntityConstraints`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#checkentityconstraints)

---

### cleanAllCache() \{#cleanallcache\}

```ts
cleanAllCache(): void;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:262](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L262)

#### Returns

`void`

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`cleanAllCache`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#cleanallcache)

---

### cleanupIncompleteRestore() \{#cleanupincompleterestore\}

```ts
cleanupIncompleteRestore(): Promise<boolean>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:203](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L203)

清理一次没做完的恢复（页面在恢复中途关闭、或恢复失败后清理本身也失败）。

#### Returns

`Promise`&lt;`boolean`&gt;

确实清理了残留时为 `true`

#### Remarks

必须在连接之前调用。拿不到独占锁说明目标正被连接或正在恢复，报 `target_busy`；
没有未完成标记时什么都不做。内存存储没有残留可言，恒为 `false`。

#### Throws

RxDBBackupError `target_busy` / `unsupported_combination` / `cleanup_pending`

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`cleanupIncompleteRestore`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#cleanupincompleterestore)

---

### completeBootstrap() \{#completebootstrap\}

```ts
completeBootstrap(): void;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:129](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L129)

**`Internal`**

关闭**引导窗**：`RxDB.connect()` 完成建表后调用一次。

#### Returns

`void`

#### Remarks

自带就绪门的适配器（SQLite family / PGlite）在引导窗内让 `query()` / `rawQuery()` /
`createTables()` 跳过就绪门 —— 那道门等的正是尚未 settle 的 `RxDB.connect()`。
本方法把状态翻到 `ready`，此后所有入口一律走正常的就绪等待。
没有就绪门的 adapter 保持默认的 no-op 实现。

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`completeBootstrap`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#completebootstrap)

---

### connect() \{#connect\}

```ts
connect(): Promise<IRxDBAdapter>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:128](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L128)

建立连接并把系统表补到当前水位。

#### Returns

`Promise`&lt;[`IRxDBAdapter`](/api/rxio/interfaces/IRxDBAdapter.md)&gt;

自身，便于链式使用

#### Remarks

建表与系统迁移都在这里发生（见 `isCurrentRxDBSystemVersion`），因此它可能很慢，
也可能因为库比本进程新而抛 `UnsupportedRxDBSystemVersionError`。

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`connect`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#connect)

---

### createClient() \{#createclient\}

```ts
protected createClient(): Promise<DesktopSqliteClient>;
```

Defined in: [rxio-adapter-electron/src/RxDBAdapterElectron.ts:84](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-electron/src/RxDBAdapterElectron.ts#L84)

创建或获取 SQLite 客户端。
具体 adapter 用各自后端的逻辑实现此方法。

#### Returns

`Promise`&lt;[`DesktopSqliteClient`](/api/rxio-adapter-electron/classes/DesktopSqliteClient.md)&gt;

#### Overrides

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`createClient`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#createclient)

---

### createRestoreTargetClient() \{#createrestoretargetclient\}

```ts
protected createRestoreTargetClient(): Promise<SqliteClientLike>;
```

Defined in: [rxio-adapter-electron/src/RxDBAdapterElectron.ts:123](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-electron/src/RxDBAdapterElectron.ts#L123)

别的窗口、别的进程可能开着同一个库文件，Web Lock 挡不住它们：恢复与清理前先让这条连接独占库文件。

#### Returns

`Promise`&lt;[`SqliteClientLike`](/api/rxio-adapter-sqlite-core/interfaces/SqliteClientLike.md)&gt;

独占库文件的连接

#### Overrides

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`createRestoreTargetClient`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#createrestoretargetclient)

---

### createTables() \{#createtables\}

```ts
createTables<T>(EntityTypes, entities?): Promise<boolean>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:208](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L208)

#### Type Parameters

| Type Parameter                                                                                     |
| -------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t-1"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

#### Parameters

| Parameter     | Type                        |
| ------------- | --------------------------- |
| `EntityTypes` | `T`[]                       |
| `entities?`   | `InstanceType`&lt;`T`&gt;[] |

#### Returns

`Promise`&lt;`boolean`&gt;

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`createTables`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#createtables)

---

### createUncachedRepository() \{#createuncachedrepository\}

```ts
createUncachedRepository<T>(EntityType, host): IRepository<T>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:127](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L127)

**`Internal`**

新建一个绑定到 `host` 的仓库，**不写入** `repository_cache`。

#### Type Parameters

| Type Parameter                                                                                     |
| -------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t-2"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

#### Parameters

| Parameter    | Type                                                                                       | Description                                          |
| ------------ | ------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| `EntityType` | `T`                                                                                        | 实体类型                                             |
| `host`       | [`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md) | 仓库要绑定到的适配器（事务场景下是 executor 的门面） |

#### Returns

[`IRepository`](/api/rxio/interfaces/IRepository.md)&lt;`T`&gt;

#### Remarks

供 [SqliteTransactionExecutor.getRepository](/api/rxio-adapter-sqlite-core/classes/SqliteTransactionExecutor.md#getrepository) 使用。之所以必须绕开缓存：缓存里的仓库
生命周期与适配器一样长，若把事务作用域的仓库写进去，事务结束后它仍留在缓存里指向一个
已提交/已回滚的事务上下文，之后的**外部**写会打到那上面。

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`createUncachedRepository`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#createuncachedrepository)

---

### createWorktreeTableSet() \{#createworktreetableset\}

```ts
createWorktreeTableSet(
   executor,
   tableSet,
   seed
): Promise<void>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:220](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L220)

在调用方的事务里建一套可写检出位的表并播种（US-314 B1.5），做法见 `worktree/worktree-table-set.ts`。

#### Parameters

| Parameter  | Type                                                                   | Description                                    |
| ---------- | ---------------------------------------------------------------------- | ---------------------------------------------- |
| `executor` | [`TransactionExecutor`](/api/rxio/interfaces/TransactionExecutor.md)   | 本适配器上一个事务的执行器                     |
| `tableSet` | [`WorktreeTableSet`](/api/rxio/classes/WorktreeTableSet.md)            | 要建的表集；成员由调用方定（版本化域里的实体） |
| `seed`     | [`WorktreeTableSetSeed`](/api/rxio/interfaces/WorktreeTableSetSeed.md) | 持有分支与要叠上的增量                         |

#### Returns

`Promise`&lt;`void`&gt;

#### Throws

[RxDBAdapterSqliteError](/api/rxio-adapter-wa-sqlite/classes/RxDBAdapterSqliteError.md) 给的是主表集、成员里有不记变更日志的实体、增量落在表集之外，或主表缺列时

#### Remarks

不写持有键：打开检出位的流程在同一笔事务里自己写。主表集随建库建表（[RxDBAdapterSqliteBase.createTables](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#createtables)），不经这里。

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`createWorktreeTableSet`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#createworktreetableset)

---

### deleteByIds() \{#deletebyids\}

```ts
deleteByIds(entityName, ids): Observable<void>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:321](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L321)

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

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`deleteByIds`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#deletebyids)

---

### disconnect() \{#disconnect\}

```ts
disconnect(): Promise<void>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:139](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L139)

断开连接并释放底层句柄。

#### Returns

`Promise`&lt;`void`&gt;

#### Remarks

与 `RxDB.destroy()` 不同，断开是**可逆**的：同一个适配器实例之后还能再 `connect()`。
实现须幂等——未连接时调用是空操作而不是抛错。

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`disconnect`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#disconnect)

---

### dropStorage() \{#dropstorage\}

```ts
dropStorage(): Promise<void>;
```

Defined in: [rxio-adapter-electron/src/RxDBAdapterElectron.ts:76](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-electron/src/RxDBAdapterElectron.ts#L76)

删掉本库在 host 上的库文件及其日志旁文件（只读检出位回收快照库，US-313）。

#### Returns

`Promise`&lt;`void`&gt;

#### Throws

RxDBAdapterSqliteError 还连着

#### Throws

[RxDBAdapterDesktopError](/api/rxio-adapter-electron/classes/RxDBAdapterDesktopError.md) host 上还有会话开着这个库时抛 `database_busy`；没注入传输层、删除失败

#### Remarks

删的动作在 host 上：renderer 拿不到文件系统，也不知道库文件的物理位置（AC#3）。
库文件本就不存在时什么都不做。

#### Overrides

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`dropStorage`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#dropstorage)

---

### dropWorktreeTableSet() \{#dropworktreetableset\}

```ts
dropWorktreeTableSet(executor, tableSet): Promise<void>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:231](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L231)

在调用方的事务里删掉一套可写检出位的表（US-314 B1.5）：按目录找，先摘触发器再删表。

#### Parameters

| Parameter  | Type                                                                 | Description                |
| ---------- | -------------------------------------------------------------------- | -------------------------- |
| `executor` | [`TransactionExecutor`](/api/rxio/interfaces/TransactionExecutor.md) | 本适配器上一个事务的执行器 |
| `tableSet` | [`WorktreeTableSet`](/api/rxio/classes/WorktreeTableSet.md)          | 要删的表集                 |

#### Returns

`Promise`&lt;`void`&gt;

#### Throws

[RxDBAdapterSqliteError](/api/rxio-adapter-wa-sqlite/classes/RxDBAdapterSqliteError.md) 给的是主表集时

#### Remarks

分支表上的持有键不归这里放，关闭检出位的流程在同一笔事务里自己放。

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`dropWorktreeTableSet`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#dropworktreetableset)

---

### emitChangeError() \{#emitchangeerror\}

```ts
emitChangeError(event): void;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:112](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L112)

报告一次变更处理失败。

#### Parameters

| Parameter | Type                                                                                           | Description |
| --------- | ---------------------------------------------------------------------------------------------- | ----------- |
| `event`   | [`SqliteChangeErrorEvent`](/api/rxio-adapter-sqlite-core/interfaces/SqliteChangeErrorEvent.md) | 失败详情    |

#### Returns

`void`

#### Remarks

由变更处理管线（`handle_rxdb_change`）调用，不面向应用代码。本方法**永不抛出**：
它所在的路径没有调用方能接住异常，抛出只会变成 unhandled rejection。

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`emitChangeError`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#emitchangeerror)

---

### getEntityByRowId() \{#getentitybyrowid\}

```ts
getEntityByRowId(rowId, EntityType): any;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:260](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L260)

#### Parameters

| Parameter    | Type                                                 |
| ------------ | ---------------------------------------------------- |
| `rowId`      | `bigint`                                             |
| `EntityType` | [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

#### Returns

`any`

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`getEntityByRowId`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#getentitybyrowid)

---

### getMetadataByIds() \{#getmetadatabyids\}

```ts
getMetadataByIds(entityName, ids): Observable<Map<string, string>>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:319](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L319)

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

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`getMetadataByIds`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#getmetadatabyids)

---

### getRepository() \{#getrepository\}

```ts
getRepository<T, RT>(EntityType): RT;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:113](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L113)

#### Type Parameters

| Type Parameter                                                                                     | Default type                                                                             |
| -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| <a id="type-parameter-t-3"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) | -                                                                                        |
| <a id="type-parameter-rt"></a> `RT`                                                                | [`SqliteRepository`](/api/rxio-adapter-wa-sqlite/classes/SqliteRepository.md)&lt;`T`&gt; |

#### Parameters

| Parameter    | Type |
| ------------ | ---- |
| `EntityType` | `T`  |

#### Returns

`RT`

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`getRepository`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#getrepository)

---

### getRowIdByEntity() \{#getrowidbyentity\}

```ts
getRowIdByEntity(entity): bigint | undefined;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:261](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L261)

#### Parameters

| Parameter | Type  |
| --------- | ----- |
| `entity`  | `any` |

#### Returns

`bigint` \| `undefined`

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`getRowIdByEntity`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#getrowidbyentity)

---

### getRxDBChangeSequence() \{#getrxdbchangesequence\}

```ts
getRxDBChangeSequence(): Promise<number>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:317](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L317)

#### Returns

`Promise`&lt;`number`&gt;

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`getRxDBChangeSequence`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#getrxdbchangesequence)

---

### importWorktreeSnapshot() \{#importworktreesnapshot\}

```ts
importWorktreeSnapshot(snapshot): Promise<void>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:76](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L76)

把主库读出的行与增量写进本库（只读检出位建快照，US-313）。

#### Parameters

| Parameter  | Type                                                                       | Description                |
| ---------- | -------------------------------------------------------------------------- | -------------------------- |
| `snapshot` | [`WorktreeSnapshotImport`](/api/rxio/interfaces/WorktreeSnapshotImport.md) | 要复制的表与叠在上面的增量 |

#### Returns

`Promise`&lt;`void`&gt;

#### Throws

[RxDBAdapterSqliteError](/api/rxio-adapter-wa-sqlite/classes/RxDBAdapterSqliteError.md) 本库装着捕获运行时

#### Remarks

一个事务，不派发事件：快照实例的实体都是 `log: false`，没有变更日志可推出事件。
增量与切分支同一份 SQL 生成，只是加密列走信封直通。

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`importWorktreeSnapshot`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#importworktreesnapshot)

---

### internalQuery() \{#internalquery\}

```ts
internalQuery(sql, bindings?): Promise<SqliteSuccessResult>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:316](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L316)

#### Parameters

| Parameter   | Type                                                                                           |
| ----------- | ---------------------------------------------------------------------------------------------- |
| `sql`       | `string`                                                                                       |
| `bindings?` | [`SQLiteCompatibleType`](/api/rxio-adapter-sqlite-core/type-aliases/SQLiteCompatibleType.md)[] |

#### Returns

`Promise`&lt;[`SqliteSuccessResult`](/api/rxio-adapter-sqlite-core/interfaces/SqliteSuccessResult.md)&gt;

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`internalQuery`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#internalquery)

---

### isEncryptedAtRest() \{#isencryptedatrest\}

```ts
isEncryptedAtRest(value): boolean;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:55](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L55)

判定一个落库值是否已处于加密后的 at-rest 形态（FR-038）。

#### Parameters

| Parameter | Type      | Description  |
| --------- | --------- | ------------ |
| `value`   | `unknown` | 落库列里的值 |

#### Returns

`boolean`

是信封串时为 `true`

#### Remarks

权威判定器只有一份，就是 `@aiao/rxio-adapter-encrypted` 的 `isEnvelope`——本方法是
核心那个可选槽位（[RxDBAdapterLocalBase.isEncryptedAtRest](/api/rxio/classes/RxDBAdapterLocalBase.md#isencryptedatrest)）到它的一句转发，
不在这里另认一套形状。`@aiao/rxio` 不能依赖加密包（依赖方向是反的），所以这一句
只能落在适配器侧。

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`isEncryptedAtRest`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#isencryptedatrest)

---

### isTableExisted() \{#istableexisted\}

```ts
isTableExisted<T>(EntityType): Promise<boolean>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:207](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L207)

#### Type Parameters

| Type Parameter                                                                                     |
| -------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t-4"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

#### Parameters

| Parameter    | Type |
| ------------ | ---- |
| `EntityType` | `T`  |

#### Returns

`Promise`&lt;`boolean`&gt;

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`isTableExisted`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#istableexisted)

---

### listWorktreeTableSetSuffixes() \{#listworktreetablesetsuffixes\}

```ts
listWorktreeTableSetSuffixes(executor): Promise<readonly string[]>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:238](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L238)

按目录列出现存的可写检出位表集（US-314 B2.6）：表名末尾是 `$<后缀>` 的表各属于哪一套。

#### Parameters

| Parameter  | Type                                                                 | Description                |
| ---------- | -------------------------------------------------------------------- | -------------------------- |
| `executor` | [`TransactionExecutor`](/api/rxio/interfaces/TransactionExecutor.md) | 本适配器上一个事务的执行器 |

#### Returns

`Promise`&lt;readonly `string`[]&gt;

表集后缀，排好序、不重复；配置里实体的主表恰好长成这个形状时不算

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`listWorktreeTableSetSuffixes`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#listworktreetablesetsuffixes)

---

### mergeChanges() \{#mergechanges\}

```ts
mergeChanges(
   actions,
   localChanges?,
   disableTriggers?
): Promise<void>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:257](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L257)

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

`Promise`&lt;`void`&gt;

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`mergeChanges`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#mergechanges)

---

### migrateSystemSchema() \{#migratesystemschema\}

```ts
migrateSystemSchema(): Promise<void>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:239](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L239)

在应用迁移或仓储运行前升级 RxDB 拥有的表。
不需要持久化系统 schema 状态的 adapter 保持默认的 no-op 实现。

#### Returns

`Promise`&lt;`void`&gt;

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`migrateSystemSchema`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#migratesystemschema)

---

### mutations() \{#mutations\}

```ts
mutations<T>(options): Promise<InstanceType<T>[]>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:206](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L206)

批量修改实体（创建/更新/删除）

#### Type Parameters

| Type Parameter                                                                                     |
| -------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t-5"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

#### Parameters

| Parameter | Type                                                                      |
| --------- | ------------------------------------------------------------------------- |
| `options` | [`RxDBMutationsMap`](/api/rxio/interfaces/RxDBMutationsMap.md)&lt;`T`&gt; |

#### Returns

`Promise`&lt;`InstanceType`&lt;`T`&gt;[]&gt;

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`mutations`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#mutations)

---

### persistentBackupStorage() \{#persistentbackupstorage\}

```ts
protected persistentBackupStorage(label): SqliteBackupStorage;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:348](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L348)

生成持久化存储后端的描述。

#### Parameters

| Parameter | Type     | Description                                 |
| --------- | -------- | ------------------------------------------- |
| `label`   | `string` | 写进 manifest 的存储名，例如 `idb` / `opfs` |

#### Returns

[`SqliteBackupStorage`](/api/rxio-adapter-sqlite-core/type-aliases/SqliteBackupStorage.md)

`storageKey` 为 `<adapter>:<label>:<dbName>` 的持久化后端

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`persistentBackupStorage`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#persistentbackupstorage)

---

### physicalTableNames() \{#physicaltablenames\}

```ts
physicalTableNames(metadata): readonly string[];
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:255](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L255)

SQLite 家族把命名空间折进表名：`public$todos`。

#### Parameters

| Parameter  | Type                                                         | Description |
| ---------- | ------------------------------------------------------------ | ----------- |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md) | 实体元数据  |

#### Returns

readonly `string`[]

逻辑名（基类那一份）加上本家族真正建出来的那个名字

#### Remarks

覆写的全部意义是**让规则只有一份**：名字由 get\_table\_name\_by\_metadata 给出，
与建表、查询、触发器用的是同一个函数。在它之前，`@aiao/rxio-plugin-working-tree` 的
版本化域按 `'$'` 自己拼了一份；拼法一改，那份不会报错，只会开始认不出这张表，于是
raw 写门禁对它静默放行。

保留基类给的逻辑名而不是只交折叠名：raw 判定宁可**多认**一个名字——多认只是多挡下
一条在本后端本来也跑不通的语句；少认的那一个恰好是绕过捕获的写会用的名字。

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`physicalTableNames`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#physicaltablenames)

---

### query() \{#query\}

```ts
query(sql, bindings?): Promise<SqliteSuccessResult>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:269](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L269)

#### Parameters

| Parameter   | Type                                                                                           |
| ----------- | ---------------------------------------------------------------------------------------------- |
| `sql`       | `string`                                                                                       |
| `bindings?` | [`SQLiteCompatibleType`](/api/rxio-adapter-sqlite-core/type-aliases/SQLiteCompatibleType.md)[] |

#### Returns

`Promise`&lt;[`SqliteSuccessResult`](/api/rxio-adapter-sqlite-core/interfaces/SqliteSuccessResult.md)&gt;

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`query`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#query)

---

### rawQuery() \{#rawquery\}

```ts
rawQuery(sql, params?): Promise<RawQueryResult>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:287](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L287)

原始 SQL。

#### Parameters

| Parameter | Type        |
| --------- | ----------- |
| `sql`     | `string`    |
| `params?` | `unknown`[] |

#### Returns

`Promise`&lt;[`RawQueryResult`](/api/rxio/interfaces/RawQueryResult.md)&gt;

#### Remarks

**judgment 由核心包出，这里只负责接上**（adapter-contract.md §2）。`rawQuery?()` 在
`IRxDBAdapter` 上是可选方法，核心包没法像四个捕获挂载点那样替适配器包住它，于是这一句
`gateRawWrite` 是本类唯一要写对的地方。判定本身一个字都不在这里重写——六份实现里只要有一份
把词法归一化写松，整条防线就有洞，而那个洞不会在任何一个后端自己的测试里现形。

这一句覆盖 **5 个 v1 适配器**（wa-sqlite / sqlite-wasm / sqlite / sqliteai / electron）：
它们都继承本类且都不覆写 `rawQuery`。在五个子类里各写一遍是 T064「不各写一份」明确排除的
形态；哪天某个子类真的覆写了 `rawQuery`，它就得自己接上，这一点由 T068 的 6 个一致性调用点兜住。

已登记的业务表在开事务前拒绝；原本会放行的调用在执行事务内重读物理目录，再过同一道门禁，
防止漏掉别的实例新建的影子表。两次判定都在业务语句下发之前。引导窗内未装捕获时保持原行为。

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`rawQuery`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#rawquery)

---

### readWorktreeSnapshotPage() \{#readworktreesnapshotpage\}

```ts
readWorktreeSnapshotPage(
   executor,
   EntityType,
   after,
   limit
): Promise<WorktreeSnapshotPage>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:65](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L65)

读一页存储形态的行（只读检出位建快照，US-313）。

#### Parameters

| Parameter    | Type                                                                                      | Description                 |
| ------------ | ----------------------------------------------------------------------------------------- | --------------------------- |
| `executor`   | [`TransactionExecutor`](/api/rxio/interfaces/TransactionExecutor.md)                      | 主库事务的执行器            |
| `EntityType` | [`EntityType`](/api/rxio/type-aliases/EntityType.md)                                      | 主实例上的实体类            |
| `after`      | \| [`WorktreeSnapshotCursor`](/api/rxio/type-aliases/WorktreeSnapshotCursor.md) \| `null` | 上一页的游标；`null` 从头读 |
| `limit`      | `number`                                                                                  | 本页最多几行                |

#### Returns

`Promise`&lt;[`WorktreeSnapshotPage`](/api/rxio/interfaces/WorktreeSnapshotPage.md)&gt;

SQLite 原值的行，按 rowid 分页

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`readWorktreeSnapshotPage`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#readworktreesnapshotpage)

---

### ready() \{#ready\}

```ts
protected ready(): Promise<void>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:385](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L385)

就绪门：**必须在获取队列槽位之前调用，绝不能在队列任务内部调用**。

#### Returns

`Promise`&lt;`void`&gt;

#### Remarks

队列并发度为 1。在临界区里等 `RxDB.connect()` 会成环：`RxDB.connect()` 的首装路径要靠
队列后方的水位线事务才能完成，而那个事务永远拿不到被占住的槽位（实测轨迹见设计文档 §1.2）。

门等的是**整个 `RxDB.connect()`**，不是「本适配器的 client 连上了没」。两者之间隔着建表、
系统迁移与水位线；曾经按 client 状态放行，于是这段窗口内到达的外部写直接打在还没建出来的
表上（`no such table`）。`RxDB.connect()` 自身按名字缓存 promise，已完成时这里只是多一次
微任务跳转。

引导链路自己**不得**走这道门（那是等自己），一律经 [bootstrapTransaction](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#bootstraptransaction)。

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`ready`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#ready)

---

### reconcileEntityIndexes()? \{#reconcileentityindexes\}

```ts
reconcileEntityIndexes ? EntityTypes : Promise<void>;
```

Defined in: [rxio/dist/rxio-adapter.d.ts:613](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/dist/rxio-adapter.d.ts#L613)

在用户迁移和缺表补建后幂等收敛实体索引。

#### Parameters

| Parameter     | Type                                                   |
| ------------- | ------------------------------------------------------ |
| `EntityTypes` | [`EntityType`](/api/rxio/type-aliases/EntityType.md)[] |

#### Returns

`Promise`&lt;`void`&gt;

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`reconcileEntityIndexes`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#reconcileentityindexes)

---

### removeCacheEntity() \{#removecacheentity\}

```ts
removeCacheEntity(entity): void;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:259](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L259)

#### Parameters

| Parameter | Type  |
| --------- | ----- |
| `entity`  | `any` |

#### Returns

`void`

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`removeCacheEntity`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#removecacheentity)

---

### removeChangeErrorListener() \{#removechangeerrorlistener\}

```ts
removeChangeErrorListener(listener): void;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:102](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L102)

取消 [addChangeErrorListener](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#addchangeerrorlistener) 的订阅。

#### Parameters

| Parameter  | Type                                                                                                   | Description                |
| ---------- | ------------------------------------------------------------------------------------------------------ | -------------------------- |
| `listener` | [`SqliteChangeErrorListener`](/api/rxio-adapter-sqlite-core/type-aliases/SqliteChangeErrorListener.md) | 注册时传入的同一个函数引用 |

#### Returns

`void`

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`removeChangeErrorListener`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#removechangeerrorlistener)

---

### removeMany() \{#removemany\}

```ts
removeMany<T>(entities): Promise<InstanceType<T>[]>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:205](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L205)

批量删除实体。

#### Type Parameters

| Type Parameter                                                                                     |
| -------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t-6"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

#### Parameters

| Parameter  | Type                        |
| ---------- | --------------------------- |
| `entities` | `InstanceType`&lt;`T`&gt;[] |

#### Returns

`Promise`&lt;`InstanceType`&lt;`T`&gt;[]&gt;

被删除的实体

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`removeMany`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#removemany)

---

### repository() \{#repository\}

```ts
protected repository<RT>(repositoryName, RepositoryClass): void;
```

Defined in: [rxio/dist/rxio-adapter.d.ts:354](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/dist/rxio-adapter.d.ts#L354)

#### Type Parameters

| Type Parameter                                                                                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-rt-1"></a> `RT` _extends_ [`RepositoryInstance`](/api/rxio/interfaces/RepositoryInstance.md)&lt;[`EntityType`](/api/rxio/type-aliases/EntityType.md)&gt; |

#### Parameters

| Parameter         | Type                                                                                                                        |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `repositoryName`  | `string`                                                                                                                    |
| `RepositoryClass` | [`AdapterRepositoryConstructor`](/api/rxio/type-aliases/AdapterRepositoryConstructor.md)&lt;`RxDBAdapterElectron`, `RT`&gt; |

#### Returns

`void`

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`repository`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#repository)

---

### restore() \{#restore\}

```ts
restore(source, options?): Promise<RxDBRestoreResult>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:192](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L192)

把 [backup](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#backup) 产出的归档恢复进本 adapter 配置的空存储。

#### Parameters

| Parameter  | Type                                                                                       | Description        |
| ---------- | ------------------------------------------------------------------------------------------ | ------------------ |
| `source`   | `ReadableStream`&lt;`Uint8Array`&lt;`ArrayBufferLike`&gt;&gt;                              | 归档字节流         |
| `options?` | [`SqliteRestoreOptions`](/api/rxio-adapter-sqlite-core/interfaces/SqliteRestoreOptions.md) | 取消信号与阶段回调 |

#### Returns

`Promise`&lt;[`RxDBRestoreResult`](/api/rxio/interfaces/RxDBRestoreResult.md)&gt;

结束标记与 manifest

#### Remarks

必须在 `rxdb.connect()` 之前调用（经 `rxdb.getAdapter(name)` 拿到尚未连接的实例）：已连接或正在恢复时
报 `target_busy`。只写入**空**目标，兼容性（adapter、引擎大版本、虚表模块、系统表 / 变更编码版本、
实体结构指纹、加密认证域）在写入第一条语句之前判定，全部核对通过后才提交。

- 持久化存储：恢复完成后正常 `rxdb.connect()` 即可；恢复中途页面被关，之后的连接报 `restore_incomplete`，
  需先 [cleanupIncompleteRestore](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#cleanupincompleterestore)。
- 内存存储：恢复出来的库只活在本实例里，由下一次 `rxdb.connect()` 接管；不连接时 [disconnect](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#disconnect) 释放它。

恢复出来的行不产生变更历史；加密库保持锁定。输入流在失败时被取消，成功时只释放读锁。

#### Throws

RxDBBackupError 见 RxDBBackupErrorCode；`cleanup_pending` 表示失败后连清理也没做完

#### Example

```typescript
rxdb.adapter('wa-sqlite', db => new RxDBAdapterWaSqlite(db, { vfs: 'IDBBatchAtomicVFS' }));
const adapter = await rxdb.getAdapter('wa-sqlite');
await adapter.restore(file.stream());
await rxdb.connect('wa-sqlite');
```

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`restore`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#restore)

---

### runInTransaction() \{#runintransaction\}

```ts
runInTransaction<T>(transactionFun, transactionLog?): Promise<Awaited<ReturnType<T>>>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:315](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L315)

执行事务工作。

#### Type Parameters

| Type Parameter                                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t-7"></a> `T` _extends_ [`TransactionFun`](/api/rxio-adapter-sqlite-core/type-aliases/TransactionFun.md) |

#### Parameters

| Parameter         | Type      | Description                       |
| ----------------- | --------- | --------------------------------- |
| `transactionFun`  | `T`       | 事务工作，参数是当前事务 executor |
| `transactionLog?` | `boolean` | -                                 |

#### Returns

`Promise`&lt;`Awaited`&lt;`ReturnType`&lt;`T`&gt;&gt;&gt;

事务工作的返回值

#### Remarks

真实适配器入口总是新开事务；executor 门面会把事务内的 `runInTransaction()` 映射为
`executor.run()`，复用当前事务且不重新入队。

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`runInTransaction`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#runintransaction)

---

### saveMany() \{#savemany\}

```ts
saveMany<T>(entities): Promise<InstanceType<T>[]>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:204](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L204)

批量写入实体（不存在则插入，存在则更新）。

#### Type Parameters

| Type Parameter                                                                                     |
| -------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t-8"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

#### Parameters

| Parameter  | Type                        |
| ---------- | --------------------------- |
| `entities` | `InstanceType`&lt;`T`&gt;[] |

#### Returns

`Promise`&lt;`InstanceType`&lt;`T`&gt;[]&gt;

落库后的实体；主键、数据库端默认值等由库回填的字段在这里才有值

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`saveMany`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#savemany)

---

### sealWorktreeReadOnly() \{#sealworktreereadonly\}

```ts
sealWorktreeReadOnly(): Promise<void>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:87](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L87)

把本库封成只读（只读检出位，US-313）：此后这条连接上的写语句被 SQLite 拒绝。

#### Returns

`Promise`&lt;`void`&gt;

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`sealWorktreeReadOnly`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#sealworktreereadonly)

---

### setRxDBChangeSequence() \{#setrxdbchangesequence\}

```ts
setRxDBChangeSequence(sequence): Promise<void>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:318](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L318)

#### Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `sequence` | `number` |

#### Returns

`Promise`&lt;`void`&gt;

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`setRxDBChangeSequence`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#setrxdbchangesequence)

---

### settleRepositoryTransaction() \{#settlerepositorytransaction\}

```ts
protected settleRepositoryTransaction(executor, committed): void;
```

Defined in: [rxio/dist/rxio-adapter.d.ts:795](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/dist/rxio-adapter.d.ts#L795)

提交或回滚公开仓库的实体状态，必须在交还事务队列之前调用。

#### Parameters

| Parameter   | Type                                                                 |
| ----------- | -------------------------------------------------------------------- |
| `executor`  | [`TransactionExecutor`](/api/rxio/interfaces/TransactionExecutor.md) |
| `committed` | `boolean`                                                            |

#### Returns

`void`

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`settleRepositoryTransaction`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#settlerepositorytransaction)

---

### setWorkingTreeCaptureHook() \{#setworkingtreecapturehook\}

```ts
setWorkingTreeCaptureHook(hook): void;
```

Defined in: [rxio/dist/rxio-adapter.d.ts:431](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/dist/rxio-adapter.d.ts#L431)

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

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`setWorkingTreeCaptureHook`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#setworkingtreecapturehook)

---

### shadowTablesWritable() \{#shadowtableswritable\}

```ts
protected shadowTablesWritable(): boolean;
```

Defined in: [rxio-adapter-electron/src/RxDBAdapterElectron.ts:114](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-electron/src/RxDBAdapterElectron.ts#L114)

Electron host 以 defensive 模式运行 SQLite，改不了影子表。

#### Returns

`boolean`

恒为 `false`

#### Remarks

host 在特权主进程里执行 renderer 透传的 SQL；defensive 挡住直接改写影子表、`writable_schema` 这类
能把库文件改坏的操作，不能为了恢复而关掉。含 FTS5 等虚表的库因此不在 Electron 的备份矩阵里。

#### Overrides

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`shadowTablesWritable`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#shadowtableswritable)

---

### sharedClientLockName() \{#sharedclientlockname\}

```ts
protected sharedClientLockName(): string | undefined;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:396](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L396)

客户端被多个标签页共用时，跨标签页串行事务用的 Web Lock 名；不共用返回 `undefined`（默认）。

#### Returns

`string` \| `undefined`

锁名；同一个共用连接上的适配器必须给出同一个名字

#### Remarks

SharedWorker 传输下，每个标签页的适配器只串行自己的队列：一个标签页的事务开着时，另一个标签页的语句会落进
这笔事务（US-314 B2.3b，修 main）。给了锁名，每个排队任务都在这把锁里跑，拿到锁先回滚死掉的标签页留下的事务
（[SqliteClientLike.rollbackOrphanTransaction](/api/rxio-adapter-sqlite-core/interfaces/SqliteClientLike.md#rollbackorphantransaction)），断开改成交还自己那一份（[SqliteClientLike.release](/api/rxio-adapter-sqlite-core/interfaces/SqliteClientLike.md#release)）。

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`sharedClientLockName`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#sharedclientlockname)

---

### switchBranch() \{#switchbranch\}

```ts
switchBranch(options): Promise<void>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:256](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L256)

#### Parameters

| Parameter | Type                                                                 |
| --------- | -------------------------------------------------------------------- |
| `options` | [`SwitchBranchOptions`](/api/rxio/interfaces/SwitchBranchOptions.md) |

#### Returns

`Promise`&lt;`void`&gt;

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`switchBranch`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#switchbranch)

---

### transaction() \{#transaction\}

```ts
transaction<T>(transactionFun, transactionLog?): Promise<Awaited<ReturnType<T>>>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:288](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L288)

通过执行器在同一事务内读写。

#### Type Parameters

| Type Parameter                                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t-9"></a> `T` _extends_ [`TransactionFun`](/api/rxio-adapter-sqlite-core/type-aliases/TransactionFun.md) |

#### Parameters

| Parameter         | Type      | Description            |
| ----------------- | --------- | ---------------------- |
| `transactionFun`  | `T`       | 持有本事务执行器的回调 |
| `transactionLog?` | `boolean` | 是否记录事务日志       |

#### Returns

`Promise`&lt;`Awaited`&lt;`ReturnType`&lt;`T`&gt;&gt;&gt;

回调结果

#### Remarks

未持有执行器的 `entity.save()` 会重新排队。事务回调里等待它会等待自己，事务无法结束。
事务内请使用 [TransactionExecutor.getRepository](/api/rxio/interfaces/TransactionExecutor.md#getrepository)；实体实例的保存入口见 [EntityBase.save](/api/rxio/classes/EntityBase.md#save)。

#### Examples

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

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`transaction`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#transaction)

---

### transactionalRepository() \{#transactionalrepository\}

```ts
protected transactionalRepository<T, R>(EntityType, repository): R;
```

Defined in: [rxio/dist/rxio-adapter.d.ts:797](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/dist/rxio-adapter.d.ts#L797)

将公开仓库的整次操作放进事务，执行器创建仓库时不调用本方法。

#### Type Parameters

| Type Parameter                                                                                      |
| --------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t-10"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |
| <a id="type-parameter-r"></a> `R` _extends_ `object`                                                |

#### Parameters

| Parameter    | Type |
| ------------ | ---- |
| `EntityType` | `T`  |
| `repository` | `R`  |

#### Returns

`R`

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`transactionalRepository`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#transactionalrepository)

---

### upsertMany() \{#upsertmany\}

```ts
upsertMany<T>(entityName, data): Observable<void>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:320](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L320)

批量 upsert 数据（QueryCache 专用）

执行 INSERT OR REPLACE 语义，用于缓存远程拉取的数据。

#### Type Parameters

| Type Parameter                       |
| ------------------------------------ |
| <a id="type-parameter-t-11"></a> `T` |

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

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`upsertMany`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#upsertmany)

---

### version() \{#version\}

```ts
version(): Promise<string>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:140](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L140)

底层数据库引擎的版本号（如 SQLite 的 `3.45.0`），用于诊断与能力判断。

#### Returns

`Promise`&lt;`string`&gt;

#### Remarks

与系统表水位号（`RXIO_SYSTEM_SCHEMA_VERSION`）无关，那是 RxDB 自己的号。

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`version`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#version)

---

### worktreeTableSetMounted() \{#worktreetablesetmounted\}

```ts
worktreeTableSetMounted(): void;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:268](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L268)

**`Internal`**

本实例换挂表集之后清掉行号缓存（US-314 B1.4）：行号按物理表记，换了一套表，同一个行号指的是另一行。

#### Returns

`void`

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`worktreeTableSetMounted`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#worktreetablesetmounted)

---

### writeQuery() \{#writequery\}

```ts
writeQuery(sql, bindings?): Promise<SqliteSuccessResult>;
```

Defined in: [rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts:270](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/RxDBAdapterSqliteBase.d.ts#L270)

#### Parameters

| Parameter   | Type                                                                                           |
| ----------- | ---------------------------------------------------------------------------------------------- |
| `sql`       | `string`                                                                                       |
| `bindings?` | [`SQLiteCompatibleType`](/api/rxio-adapter-sqlite-core/type-aliases/SQLiteCompatibleType.md)[] |

#### Returns

`Promise`&lt;[`SqliteSuccessResult`](/api/rxio-adapter-sqlite-core/interfaces/SqliteSuccessResult.md)&gt;

#### Inherited from

[`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md).[`writeQuery`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md#writequery)
