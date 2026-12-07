# P2PFileManifestEntity

Defined in: [rxio-plugin-p2p/src/p2p-file-manifest.entity.ts:24](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-p2p/src/p2p-file-manifest.entity.ts#L24)

经同步复制的 P2P 持有声明；文件字节仍由 P2P 通道传输。

## Extends

- [`EntityBase`](/api/rxio/classes/EntityBase.md)

## Constructors

### Constructor

```ts
new P2PFileManifestEntity(initData?): P2PFileManifestEntity;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:117](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/dist/entity/entity-base.d.ts#L117)

实体基类构造函数
子类会通过 Entity 装饰器增强此构造函数

#### Parameters

| Parameter   | Type      |
| ----------- | --------- |
| `initData?` | `unknown` |

#### Returns

`P2PFileManifestEntity`

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`constructor`](/api/rxio/classes/EntityBase.md#constructor)

## Properties

### chunkHashes \{#chunkhashes\}

```ts
chunkHashes: string[];
```

Defined in: [rxio-plugin-p2p/src/p2p-file-manifest.entity.ts:34](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-p2p/src/p2p-file-manifest.entity.ts#L34)

每块的 SHA-256，按块序排列。

---

### chunkSize \{#chunksize\}

```ts
chunkSize: number;
```

Defined in: [rxio-plugin-p2p/src/p2p-file-manifest.entity.ts:32](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-p2p/src/p2p-file-manifest.entity.ts#L32)

定长块大小。

---

### contentHash \{#contenthash\}

```ts
contentHash: string;
```

Defined in: [rxio-plugin-p2p/src/p2p-file-manifest.entity.ts:26](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-p2p/src/p2p-file-manifest.entity.ts#L26)

整个文件的 SHA-256（小写 hex）。

---

### createdAt \{#createdat\}

```ts
readonly createdAt: Date;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:36](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/dist/entity/entity-base.d.ts#L36)

创建时间
实体创建时自动设置为当前时间

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`createdAt`](/api/rxio/classes/EntityBase.md#createdat)

---

### createdBy? \{#createdby\}

```ts
readonly createdBy?: `${string}-${string}-${string}-${string}-${string}` | null;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:46](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/dist/entity/entity-base.d.ts#L46)

创建者ID
记录创建此实体的用户ID

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`createdBy`](/api/rxio/classes/EntityBase.md#createdby)

---

### fileName \{#filename\}

```ts
fileName: string;
```

Defined in: [rxio-plugin-p2p/src/p2p-file-manifest.entity.ts:28](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-p2p/src/p2p-file-manifest.entity.ts#L28)

展示用文件名。

---

### holderId \{#holderid\}

```ts
holderId: string;
```

Defined in: [rxio-plugin-p2p/src/p2p-file-manifest.entity.ts:38](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-p2p/src/p2p-file-manifest.entity.ts#L38)

由认证主体与设备派生的持有者 ID。

---

### id \{#id\}

```ts
readonly id: `${string}-${string}-${string}-${string}-${string}`;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:31](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/dist/entity/entity-base.d.ts#L31)

实体唯一标识符
自动生成的UUID，作为主键

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`id`](/api/rxio/classes/EntityBase.md#id)

---

### remove \{#remove\}

```ts
remove: () => Promise<P2PFileManifestEntity>;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:97](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/dist/entity/entity-base.d.ts#L97)

删除

#### Returns

`Promise`&lt;`P2PFileManifestEntity`&gt;

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`remove`](/api/rxio/classes/EntityBase.md#remove)

---

### reset \{#reset\}

```ts
reset: () => void;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:101](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/dist/entity/entity-base.d.ts#L101)

重置数据

#### Returns

`void`

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`reset`](/api/rxio/classes/EntityBase.md#reset)

---

### save \{#save\}

```ts
save: () => Promise<P2PFileManifestEntity>;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:110](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/dist/entity/entity-base.d.ts#L110)

保存实体。

#### Returns

`Promise`&lt;`P2PFileManifestEntity`&gt;

#### Remarks

本入口不持有事务执行器，会重新进入适配器队列。
事务回调中等待本方法会等待当前事务结束；请改用 [TransactionExecutor.getRepository](/api/rxio/interfaces/TransactionExecutor.md#getrepository)。
完整正反例见 [RxDBAdapterLocalBase.transaction](/api/rxio/classes/RxDBAdapterLocalBase.md#transaction)。

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`save`](/api/rxio/classes/EntityBase.md#save)

---

### size \{#size\}

```ts
size: number;
```

Defined in: [rxio-plugin-p2p/src/p2p-file-manifest.entity.ts:30](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-p2p/src/p2p-file-manifest.entity.ts#L30)

文件字节数。

---

### sourceUrl \{#sourceurl\}

```ts
sourceUrl: string | null;
```

Defined in: [rxio-plugin-p2p/src/p2p-file-manifest.entity.ts:36](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-p2p/src/p2p-file-manifest.entity.ts#L36)

服务器回退下载地址；没有时为空。

---

### updatedAt \{#updatedat\}

```ts
readonly updatedAt: Date;
```

Defined in: [rxio-plugin-p2p/src/p2p-file-manifest.entity.ts:40](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-p2p/src/p2p-file-manifest.entity.ts#L40)

EntityBase 的 Date 时间戳是清单 wire `updatedAt` 的本地时间源。

#### Overrides

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`updatedAt`](/api/rxio/classes/EntityBase.md#updatedat)

---

### updatedBy? \{#updatedby\}

```ts
readonly updatedBy?: `${string}-${string}-${string}-${string}-${string}` | null;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:51](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/dist/entity/entity-base.d.ts#L51)

更新者ID
记录最后更新此实体的用户ID

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`updatedBy`](/api/rxio/classes/EntityBase.md#updatedby)

---

### count \{#count\}

```ts
static count: <T>(this, options) => Observable<number>;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:93](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/dist/entity/entity-base.d.ts#L93)

查询实体数量

#### Type Parameters

| Type Parameter                                                                                                                |
| ----------------------------------------------------------------------------------------------------------------------------- |
| `T` _extends_ [`EntityBase`](/api/rxio/classes/EntityBase.md)&lt;[`RxDBEntityId`](/api/rxio/type-aliases/RxDBEntityId.md)&gt; |

#### Parameters

| Parameter | Type                                                                        | Description               |
| --------- | --------------------------------------------------------------------------- | ------------------------- |
| `this`    | new () => `T`                                                               | -                         |
| `options` | [`CountOptions`](/api/rxio/interfaces/CountOptions.md)&lt;new () => `T`&gt; | 查询选项，包含 where 条件 |

#### Returns

`Observable`&lt;`number`&gt;

Observable 包装的数量

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`count`](/api/rxio/classes/EntityBase.md#count)

---

### find \{#find\}

```ts
static find: <T>(this, options) => Observable<T[]>;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:75](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/dist/entity/entity-base.d.ts#L75)

查询多个实体

#### Type Parameters

| Type Parameter                                                                                                                |
| ----------------------------------------------------------------------------------------------------------------------------- |
| `T` _extends_ [`EntityBase`](/api/rxio/classes/EntityBase.md)&lt;[`RxDBEntityId`](/api/rxio/type-aliases/RxDBEntityId.md)&gt; |

#### Parameters

| Parameter | Type                                                                      | Description                                 |
| --------- | ------------------------------------------------------------------------- | ------------------------------------------- |
| `this`    | new () => `T`                                                             | -                                           |
| `options` | [`FindOptions`](/api/rxio/interfaces/FindOptions.md)&lt;new () => `T`&gt; | 查询选项，包含 where 条件、limit、offset 等 |

#### Returns

`Observable`&lt;`T`[]&gt;

Observable 包装的实体实例数组

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`find`](/api/rxio/classes/EntityBase.md#find)

---

### findAll \{#findall\}

```ts
static findAll: <T>(this, options) => Observable<T[]>;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:81](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/dist/entity/entity-base.d.ts#L81)

查询所有实体

#### Type Parameters

| Type Parameter                                                                                                                |
| ----------------------------------------------------------------------------------------------------------------------------- |
| `T` _extends_ [`EntityBase`](/api/rxio/classes/EntityBase.md)&lt;[`RxDBEntityId`](/api/rxio/type-aliases/RxDBEntityId.md)&gt; |

#### Parameters

| Parameter | Type                                                                            | Description                                   |
| --------- | ------------------------------------------------------------------------------- | --------------------------------------------- |
| `this`    | new () => `T`                                                                   | -                                             |
| `options` | [`FindAllOptions`](/api/rxio/interfaces/FindAllOptions.md)&lt;new () => `T`&gt; | 查询选项，包含 where 条件和排序（不限制数量） |

#### Returns

`Observable`&lt;`T`[]&gt;

Observable 包装的实体实例数组

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`findAll`](/api/rxio/classes/EntityBase.md#findall)

---

### findByCursor \{#findbycursor\}

```ts
static findByCursor: <T>(this, options) => Observable<T[]>;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:87](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/dist/entity/entity-base.d.ts#L87)

通过游标进行分页查询

#### Type Parameters

| Type Parameter                                                                                                                |
| ----------------------------------------------------------------------------------------------------------------------------- |
| `T` _extends_ [`EntityBase`](/api/rxio/classes/EntityBase.md)&lt;[`RxDBEntityId`](/api/rxio/type-aliases/RxDBEntityId.md)&gt; |

#### Parameters

| Parameter | Type                                                                                      | Description                                   |
| --------- | ----------------------------------------------------------------------------------------- | --------------------------------------------- |
| `this`    | new () => `T`                                                                             | -                                             |
| `options` | [`FindByCursorOptions`](/api/rxio/interfaces/FindByCursorOptions.md)&lt;new () => `T`&gt; | 游标分页选项，包含 orderBy、before/after 游标 |

#### Returns

`Observable`&lt;`T`[]&gt;

Observable 包装的实体实例数组

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`findByCursor`](/api/rxio/classes/EntityBase.md#findbycursor)

---

### findOne \{#findone\}

```ts
static findOne: <T>(this, options) => Observable<T | null>;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:63](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/dist/entity/entity-base.d.ts#L63)

查找一个实体

#### Type Parameters

| Type Parameter                                                                                                                |
| ----------------------------------------------------------------------------------------------------------------------------- |
| `T` _extends_ [`EntityBase`](/api/rxio/classes/EntityBase.md)&lt;[`RxDBEntityId`](/api/rxio/type-aliases/RxDBEntityId.md)&gt; |

#### Parameters

| Parameter | Type                                                                            | Description               |
| --------- | ------------------------------------------------------------------------------- | ------------------------- |
| `this`    | new () => `T`                                                                   | -                         |
| `options` | [`FindOneOptions`](/api/rxio/interfaces/FindOneOptions.md)&lt;new () => `T`&gt; | 查询选项，包含 where 条件 |

#### Returns

`Observable`&lt;`T` \| `null`&gt;

Observable 包装的实体实例或 null

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`findOne`](/api/rxio/classes/EntityBase.md#findone)

---

### findOneOrFail \{#findoneorfail\}

```ts
static findOneOrFail: <T>(this, options) => Observable<T>;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:69](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/dist/entity/entity-base.d.ts#L69)

查找一个实体，查不到就抛出错误

#### Type Parameters

| Type Parameter                                                                                                                |
| ----------------------------------------------------------------------------------------------------------------------------- |
| `T` _extends_ [`EntityBase`](/api/rxio/classes/EntityBase.md)&lt;[`RxDBEntityId`](/api/rxio/type-aliases/RxDBEntityId.md)&gt; |

#### Parameters

| Parameter | Type                                                                                        | Description               |
| --------- | ------------------------------------------------------------------------------------------- | ------------------------- |
| `this`    | new () => `T`                                                                               | -                         |
| `options` | [`FindOneOrFailOptions`](/api/rxio/interfaces/FindOneOrFailOptions.md)&lt;new () => `T`&gt; | 查询选项，包含 where 条件 |

#### Returns

`Observable`&lt;`T`&gt;

Observable 包装的实体实例

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`findOneOrFail`](/api/rxio/classes/EntityBase.md#findoneorfail)

---

### get \{#get\}

```ts
static get: <T>(this, id) => Observable<T>;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:57](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/dist/entity/entity-base.d.ts#L57)

根据 id 获取实体

#### Type Parameters

| Type Parameter                                                                                                                |
| ----------------------------------------------------------------------------------------------------------------------------- |
| `T` _extends_ [`EntityBase`](/api/rxio/classes/EntityBase.md)&lt;[`RxDBEntityId`](/api/rxio/type-aliases/RxDBEntityId.md)&gt; |

#### Parameters

| Parameter | Type          | Description      |
| --------- | ------------- | ---------------- |
| `this`    | new () => `T` | -                |
| `id`      | `T`\[`"id"`\] | 实体的唯一标识符 |

#### Returns

`Observable`&lt;`T`&gt;

Observable 包装的实体实例

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`get`](/api/rxio/classes/EntityBase.md#get)
