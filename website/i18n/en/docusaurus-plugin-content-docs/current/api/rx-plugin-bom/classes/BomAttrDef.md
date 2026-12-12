# BomAttrDef

Defined in: [rx-plugin-bom/src/entities.ts:1120](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/entities.ts#L1120)

扩展属性声明（`bom$attr_def`，US-519）：`(code, appliesTo)` 唯一（同一 code 可跨作用域，
AC#6）；写入期按声明校验（枚举/必填/作用域）；过滤查询按 `data_type` 比较。

## Remarks

声明自身由仓储保存期校验：`dataType` / `appliesTo` 只认白名单，`enumValues` 为 NULL 或 JSON 字符串数组
（存储层不设 CHECK；直连 SQL 写坏的存量在读取侧点名该声明拒绝）。

## Extends

- [`EntityBase`](/api/rx/classes/EntityBase.md)

## Constructors

### Constructor

```ts
new BomAttrDef(initData?): BomAttrDef;
```

Defined in: [rx/dist/entity/entity-base.d.ts:117](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/dist/entity/entity-base.d.ts#L117)

实体基类构造函数
子类会通过 Entity 装饰器增强此构造函数

#### Parameters

| Parameter   | Type      |
| ----------- | --------- |
| `initData?` | `unknown` |

#### Returns

`BomAttrDef`

#### Inherited from

[`EntityBase`](/api/rx/classes/EntityBase.md).[`constructor`](/api/rx/classes/EntityBase.md#constructor)

## Properties

### appliesTo \{#appliesto\}

```ts
appliesTo: 'bom_line_occurrence' | 'bom_header' | 'item';
```

Defined in: [rx-plugin-bom/src/entities.ts:1125](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/entities.ts#L1125)

---

### code \{#code\}

```ts
code: string;
```

Defined in: [rx-plugin-bom/src/entities.ts:1121](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/entities.ts#L1121)

---

### createdAt \{#createdat\}

```ts
readonly createdAt: Date;
```

Defined in: [rx/dist/entity/entity-base.d.ts:36](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/dist/entity/entity-base.d.ts#L36)

创建时间
实体创建时自动设置为当前时间

#### Inherited from

[`EntityBase`](/api/rx/classes/EntityBase.md).[`createdAt`](/api/rx/classes/EntityBase.md#createdat)

---

### createdBy? \{#createdby\}

```ts
readonly createdBy?: `${string}-${string}-${string}-${string}-${string}` | null;
```

Defined in: [rx/dist/entity/entity-base.d.ts:46](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/dist/entity/entity-base.d.ts#L46)

创建者ID
记录创建此实体的用户ID

#### Inherited from

[`EntityBase`](/api/rx/classes/EntityBase.md).[`createdBy`](/api/rx/classes/EntityBase.md#createdby)

---

### dataType \{#datatype\}

```ts
dataType: 'string' | 'number' | 'boolean' | 'date';
```

Defined in: [rx-plugin-bom/src/entities.ts:1122](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/entities.ts#L1122)

---

### enumValues \{#enumvalues\}

```ts
enumValues: string | null;
```

Defined in: [rx-plugin-bom/src/entities.ts:1124](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/entities.ts#L1124)

---

### id \{#id\}

```ts
readonly id: `${string}-${string}-${string}-${string}-${string}`;
```

Defined in: [rx/dist/entity/entity-base.d.ts:31](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/dist/entity/entity-base.d.ts#L31)

实体唯一标识符
自动生成的UUID，作为主键

#### Inherited from

[`EntityBase`](/api/rx/classes/EntityBase.md).[`id`](/api/rx/classes/EntityBase.md#id)

---

### remove \{#remove\}

```ts
remove: () => Promise<BomAttrDef>;
```

Defined in: [rx/dist/entity/entity-base.d.ts:97](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/dist/entity/entity-base.d.ts#L97)

删除

#### Returns

`Promise`&lt;`BomAttrDef`&gt;

#### Inherited from

[`EntityBase`](/api/rx/classes/EntityBase.md).[`remove`](/api/rx/classes/EntityBase.md#remove)

---

### required \{#required\}

```ts
required: boolean;
```

Defined in: [rx-plugin-bom/src/entities.ts:1123](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/entities.ts#L1123)

---

### reset \{#reset\}

```ts
reset: () => void;
```

Defined in: [rx/dist/entity/entity-base.d.ts:101](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/dist/entity/entity-base.d.ts#L101)

重置数据

#### Returns

`void`

#### Inherited from

[`EntityBase`](/api/rx/classes/EntityBase.md).[`reset`](/api/rx/classes/EntityBase.md#reset)

---

### save \{#save\}

```ts
save: () => Promise<BomAttrDef>;
```

Defined in: [rx/dist/entity/entity-base.d.ts:110](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/dist/entity/entity-base.d.ts#L110)

保存实体。

#### Returns

`Promise`&lt;`BomAttrDef`&gt;

#### Remarks

本入口不持有事务执行器，会重新进入适配器队列。
事务回调中等待本方法会等待当前事务结束；请改用 [TransactionExecutor.getRepository](/api/rx/interfaces/TransactionExecutor.md#getrepository)。
完整正反例见 [RxDBAdapterLocalBase.transaction](/api/rx/classes/RxDBAdapterLocalBase.md#transaction)。

#### Inherited from

[`EntityBase`](/api/rx/classes/EntityBase.md).[`save`](/api/rx/classes/EntityBase.md#save)

---

### unit \{#unit\}

```ts
unit: string | null;
```

Defined in: [rx-plugin-bom/src/entities.ts:1126](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/entities.ts#L1126)

---

### updatedAt \{#updatedat\}

```ts
readonly updatedAt: Date;
```

Defined in: [rx/dist/entity/entity-base.d.ts:41](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/dist/entity/entity-base.d.ts#L41)

更新时间
实体创建或更新时自动设置为当前时间

#### Inherited from

[`EntityBase`](/api/rx/classes/EntityBase.md).[`updatedAt`](/api/rx/classes/EntityBase.md#updatedat)

---

### updatedBy? \{#updatedby\}

```ts
readonly updatedBy?: `${string}-${string}-${string}-${string}-${string}` | null;
```

Defined in: [rx/dist/entity/entity-base.d.ts:51](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/dist/entity/entity-base.d.ts#L51)

更新者ID
记录最后更新此实体的用户ID

#### Inherited from

[`EntityBase`](/api/rx/classes/EntityBase.md).[`updatedBy`](/api/rx/classes/EntityBase.md#updatedby)

---

### count \{#count\}

```ts
static count: <T>(this, options) => Observable<number>;
```

Defined in: [rx/dist/entity/entity-base.d.ts:93](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/dist/entity/entity-base.d.ts#L93)

查询实体数量

#### Type Parameters

| Type Parameter                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------- |
| `T` _extends_ [`EntityBase`](/api/rx/classes/EntityBase.md)&lt;[`RxDBEntityId`](/api/rx/type-aliases/RxDBEntityId.md)&gt; |

#### Parameters

| Parameter | Type                                                                      | Description               |
| --------- | ------------------------------------------------------------------------- | ------------------------- |
| `this`    | new () => `T`                                                             | -                         |
| `options` | [`CountOptions`](/api/rx/interfaces/CountOptions.md)&lt;new () => `T`&gt; | 查询选项，包含 where 条件 |

#### Returns

`Observable`&lt;`number`&gt;

Observable 包装的数量

#### Inherited from

[`EntityBase`](/api/rx/classes/EntityBase.md).[`count`](/api/rx/classes/EntityBase.md#count)

---

### find \{#find\}

```ts
static find: <T>(this, options) => Observable<T[]>;
```

Defined in: [rx/dist/entity/entity-base.d.ts:75](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/dist/entity/entity-base.d.ts#L75)

查询多个实体

#### Type Parameters

| Type Parameter                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------- |
| `T` _extends_ [`EntityBase`](/api/rx/classes/EntityBase.md)&lt;[`RxDBEntityId`](/api/rx/type-aliases/RxDBEntityId.md)&gt; |

#### Parameters

| Parameter | Type                                                                    | Description                                 |
| --------- | ----------------------------------------------------------------------- | ------------------------------------------- |
| `this`    | new () => `T`                                                           | -                                           |
| `options` | [`FindOptions`](/api/rx/interfaces/FindOptions.md)&lt;new () => `T`&gt; | 查询选项，包含 where 条件、limit、offset 等 |

#### Returns

`Observable`&lt;`T`[]&gt;

Observable 包装的实体实例数组

#### Inherited from

[`EntityBase`](/api/rx/classes/EntityBase.md).[`find`](/api/rx/classes/EntityBase.md#find)

---

### findAll \{#findall\}

```ts
static findAll: <T>(this, options) => Observable<T[]>;
```

Defined in: [rx/dist/entity/entity-base.d.ts:81](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/dist/entity/entity-base.d.ts#L81)

查询所有实体

#### Type Parameters

| Type Parameter                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------- |
| `T` _extends_ [`EntityBase`](/api/rx/classes/EntityBase.md)&lt;[`RxDBEntityId`](/api/rx/type-aliases/RxDBEntityId.md)&gt; |

#### Parameters

| Parameter | Type                                                                          | Description                                   |
| --------- | ----------------------------------------------------------------------------- | --------------------------------------------- |
| `this`    | new () => `T`                                                                 | -                                             |
| `options` | [`FindAllOptions`](/api/rx/interfaces/FindAllOptions.md)&lt;new () => `T`&gt; | 查询选项，包含 where 条件和排序（不限制数量） |

#### Returns

`Observable`&lt;`T`[]&gt;

Observable 包装的实体实例数组

#### Inherited from

[`EntityBase`](/api/rx/classes/EntityBase.md).[`findAll`](/api/rx/classes/EntityBase.md#findall)

---

### findByCursor \{#findbycursor\}

```ts
static findByCursor: <T>(this, options) => Observable<T[]>;
```

Defined in: [rx/dist/entity/entity-base.d.ts:87](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/dist/entity/entity-base.d.ts#L87)

通过游标进行分页查询

#### Type Parameters

| Type Parameter                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------- |
| `T` _extends_ [`EntityBase`](/api/rx/classes/EntityBase.md)&lt;[`RxDBEntityId`](/api/rx/type-aliases/RxDBEntityId.md)&gt; |

#### Parameters

| Parameter | Type                                                                                    | Description                                   |
| --------- | --------------------------------------------------------------------------------------- | --------------------------------------------- |
| `this`    | new () => `T`                                                                           | -                                             |
| `options` | [`FindByCursorOptions`](/api/rx/interfaces/FindByCursorOptions.md)&lt;new () => `T`&gt; | 游标分页选项，包含 orderBy、before/after 游标 |

#### Returns

`Observable`&lt;`T`[]&gt;

Observable 包装的实体实例数组

#### Inherited from

[`EntityBase`](/api/rx/classes/EntityBase.md).[`findByCursor`](/api/rx/classes/EntityBase.md#findbycursor)

---

### findOne \{#findone\}

```ts
static findOne: <T>(this, options) => Observable<T | null>;
```

Defined in: [rx/dist/entity/entity-base.d.ts:63](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/dist/entity/entity-base.d.ts#L63)

查找一个实体

#### Type Parameters

| Type Parameter                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------- |
| `T` _extends_ [`EntityBase`](/api/rx/classes/EntityBase.md)&lt;[`RxDBEntityId`](/api/rx/type-aliases/RxDBEntityId.md)&gt; |

#### Parameters

| Parameter | Type                                                                          | Description               |
| --------- | ----------------------------------------------------------------------------- | ------------------------- |
| `this`    | new () => `T`                                                                 | -                         |
| `options` | [`FindOneOptions`](/api/rx/interfaces/FindOneOptions.md)&lt;new () => `T`&gt; | 查询选项，包含 where 条件 |

#### Returns

`Observable`&lt;`T` \| `null`&gt;

Observable 包装的实体实例或 null

#### Inherited from

[`EntityBase`](/api/rx/classes/EntityBase.md).[`findOne`](/api/rx/classes/EntityBase.md#findone)

---

### findOneOrFail \{#findoneorfail\}

```ts
static findOneOrFail: <T>(this, options) => Observable<T>;
```

Defined in: [rx/dist/entity/entity-base.d.ts:69](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/dist/entity/entity-base.d.ts#L69)

查找一个实体，查不到就抛出错误

#### Type Parameters

| Type Parameter                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------- |
| `T` _extends_ [`EntityBase`](/api/rx/classes/EntityBase.md)&lt;[`RxDBEntityId`](/api/rx/type-aliases/RxDBEntityId.md)&gt; |

#### Parameters

| Parameter | Type                                                                                      | Description               |
| --------- | ----------------------------------------------------------------------------------------- | ------------------------- |
| `this`    | new () => `T`                                                                             | -                         |
| `options` | [`FindOneOrFailOptions`](/api/rx/interfaces/FindOneOrFailOptions.md)&lt;new () => `T`&gt; | 查询选项，包含 where 条件 |

#### Returns

`Observable`&lt;`T`&gt;

Observable 包装的实体实例

#### Inherited from

[`EntityBase`](/api/rx/classes/EntityBase.md).[`findOneOrFail`](/api/rx/classes/EntityBase.md#findoneorfail)

---

### get \{#get\}

```ts
static get: <T>(this, id) => Observable<T>;
```

Defined in: [rx/dist/entity/entity-base.d.ts:57](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/dist/entity/entity-base.d.ts#L57)

根据 id 获取实体

#### Type Parameters

| Type Parameter                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------- |
| `T` _extends_ [`EntityBase`](/api/rx/classes/EntityBase.md)&lt;[`RxDBEntityId`](/api/rx/type-aliases/RxDBEntityId.md)&gt; |

#### Parameters

| Parameter | Type          | Description      |
| --------- | ------------- | ---------------- |
| `this`    | new () => `T` | -                |
| `id`      | `T`\[`"id"`\] | 实体的唯一标识符 |

#### Returns

`Observable`&lt;`T`&gt;

Observable 包装的实体实例

#### Inherited from

[`EntityBase`](/api/rx/classes/EntityBase.md).[`get`](/api/rx/classes/EntityBase.md#get)
