# BomMap

Defined in: [rx-plugin-bom/src/entities.ts:975](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/entities.ts#L975)

EBOM↔MBOM 行映射（`bom$bom_map`，US-516）：逻辑行 ↔ 逻辑行多对多，六态 `relation`；
`added` 只能 source 为 NULL、`removed` 只能 target 为 NULL、其余四态两侧必填、不允许双 NULL
（单行 CHECK 兜底）；路径级映射带 `sourceLinePath`（自 EBOM 根起的逻辑行 ID 序列，只作用于
那一条路径）；跟进基线存 `targetOccurrenceId` 与「到源行为止的解析步骤集合」JSON。

## Extends

- [`EntityBase`](/api/rx/classes/EntityBase.md)

## Constructors

### Constructor

```ts
new BomMap(initData?): BomMap;
```

Defined in: [rx/dist/entity/entity-base.d.ts:117](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/dist/entity/entity-base.d.ts#L117)

实体基类构造函数
子类会通过 Entity 装饰器增强此构造函数

#### Parameters

| Parameter   | Type      |
| ----------- | --------- |
| `initData?` | `unknown` |

#### Returns

`BomMap`

#### Inherited from

[`EntityBase`](/api/rx/classes/EntityBase.md).[`constructor`](/api/rx/classes/EntityBase.md#constructor)

## Properties

### baselineSteps \{#baselinesteps\}

```ts
baselineSteps: string | null;
```

Defined in: [rx-plugin-bom/src/entities.ts:979](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/entities.ts#L979)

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

### relation \{#relation\}

```ts
relation: 'added' | 'one_to_one' | 'split' | 'merge' | 'removed' | 'resequenced';
```

Defined in: [rx-plugin-bom/src/entities.ts:976](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/entities.ts#L976)

---

### remove \{#remove\}

```ts
remove: () => Promise<BomMap>;
```

Defined in: [rx/dist/entity/entity-base.d.ts:97](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/dist/entity/entity-base.d.ts#L97)

删除

#### Returns

`Promise`&lt;`BomMap`&gt;

#### Inherited from

[`EntityBase`](/api/rx/classes/EntityBase.md).[`remove`](/api/rx/classes/EntityBase.md#remove)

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
save: () => Promise<BomMap>;
```

Defined in: [rx/dist/entity/entity-base.d.ts:110](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/dist/entity/entity-base.d.ts#L110)

保存实体。

#### Returns

`Promise`&lt;`BomMap`&gt;

#### Remarks

本入口不持有事务执行器，会重新进入适配器队列。
事务回调中等待本方法会等待当前事务结束；请改用 [TransactionExecutor.getRepository](/api/rx/interfaces/TransactionExecutor.md#getrepository)。
完整正反例见 [RxDBAdapterLocalBase.transaction](/api/rx/classes/RxDBAdapterLocalBase.md#transaction)。

#### Inherited from

[`EntityBase`](/api/rx/classes/EntityBase.md).[`save`](/api/rx/classes/EntityBase.md#save)

---

### scopeId \{#scopeid\}

```ts
scopeId: string;
```

Defined in: [rx-plugin-bom/src/entities.ts:980](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/entities.ts#L980)

---

### sourceLineId \{#sourcelineid\}

```ts
sourceLineId: string | null;
```

Defined in: [rx-plugin-bom/src/entities.ts:981](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/entities.ts#L981)

---

### sourceLinePath \{#sourcelinepath\}

```ts
sourceLinePath: string | null;
```

Defined in: [rx-plugin-bom/src/entities.ts:977](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/entities.ts#L977)

---

### targetLineId \{#targetlineid\}

```ts
targetLineId: string | null;
```

Defined in: [rx-plugin-bom/src/entities.ts:982](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/entities.ts#L982)

---

### targetOccurrenceId \{#targetoccurrenceid\}

```ts
targetOccurrenceId: string | null;
```

Defined in: [rx-plugin-bom/src/entities.ts:978](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/entities.ts#L978)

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
