---
sidebar_label: 'EntityBase⟨Id⟩'
---

# EntityBase`<Id>`

Defined in: [rxio/src/entity/entity-base.ts:100](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-base.ts#L100)

实体基类
所有需要同步的实体都应该继承此类

提供通用的实体属性，如ID、创建时间、更新时间等
自动处理这些字段的默认值和只读属性

## Example

```typescript
@Entity({ name: 'User' })
class User extends EntityBase {}
```

## Implements

实现实体接口

## Extended by

- [`Board`](/api/rxio-plugin-board/classes/Board.md)
- [`BoardLabel`](/api/rxio-plugin-board/classes/BoardLabel.md)
- [`Column`](/api/rxio-plugin-board/classes/Column.md)
- [`Task`](/api/rxio-plugin-board/classes/Task.md)
- [`TaskLabel`](/api/rxio-plugin-board/classes/TaskLabel.md)
- [`Board`](/api/rxio-plugin-board-angular/interfaces/Board.md)
- [`BoardLabel`](/api/rxio-plugin-board-angular/interfaces/BoardLabel.md)
- [`Column`](/api/rxio-plugin-board-angular/interfaces/Column.md)
- [`Task`](/api/rxio-plugin-board-angular/interfaces/Task.md)
- [`Board`](/api/rxio-plugin-board-react/interfaces/Board.md)
- [`BoardLabel`](/api/rxio-plugin-board-react/interfaces/BoardLabel.md)
- [`Column`](/api/rxio-plugin-board-react/interfaces/Column.md)
- [`Task`](/api/rxio-plugin-board-react/interfaces/Task.md)
- [`Board`](/api/rxio-plugin-board-vue/interfaces/Board.md)
- [`BoardLabel`](/api/rxio-plugin-board-vue/interfaces/BoardLabel.md)
- [`Column`](/api/rxio-plugin-board-vue/interfaces/Column.md)
- [`Task`](/api/rxio-plugin-board-vue/interfaces/Task.md)
- [`P2PFileManifestEntity`](/api/rxio-plugin-p2p/classes/P2PFileManifestEntity.md)
- [`GraphEntityBase`](/api/rxio-plugin-graph/classes/GraphEntityBase.md)
- [`StorageFileMeta`](/api/rxio-plugin-storage/classes/StorageFileMeta.md)
- [`TreeAdjacencyListEntityBase`](/api/rxio-plugin-tree/classes/TreeAdjacencyListEntityBase.md)

## Type Parameters

| Type Parameter                                                                                         | Default type                             |
| ------------------------------------------------------------------------------------------------------ | ---------------------------------------- |
| <a id="type-parameter-id"></a> `Id` _extends_ [`RxDBEntityId`](/api/rxio/type-aliases/RxDBEntityId.md) | [`UUID`](/api/rxio/type-aliases/UUID.md) |

## Implements

- [`IEntity`](/api/rxio/interfaces/IEntity.md)

## Constructors

### Constructor

```ts
new EntityBase<Id>(initData?): EntityBase<Id>;
```

Defined in: [rxio/src/entity/entity-base.ts:222](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-base.ts#L222)

实体基类构造函数
子类会通过 Entity 装饰器增强此构造函数

#### Parameters

| Parameter   | Type      |
| ----------- | --------- |
| `initData?` | `unknown` |

#### Returns

`EntityBase`&lt;`Id`&gt;

## Properties

### createdAt \{#createdat\}

```ts
readonly createdAt: Date;
```

Defined in: [rxio/src/entity/entity-base.ts:111](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-base.ts#L111)

创建时间
实体创建时自动设置为当前时间

#### Implementation of

[`IEntity`](/api/rxio/interfaces/IEntity.md).[`createdAt`](/api/rxio/interfaces/IEntity.md#createdat)

---

### createdBy? \{#createdby\}

```ts
readonly createdBy?: `${string}-${string}-${string}-${string}-${string}` | null;
```

Defined in: [rxio/src/entity/entity-base.ts:123](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-base.ts#L123)

创建者ID
记录创建此实体的用户ID

#### Implementation of

[`IEntity`](/api/rxio/interfaces/IEntity.md).[`createdBy`](/api/rxio/interfaces/IEntity.md#createdby)

---

### id \{#id\}

```ts
readonly id: Id;
```

Defined in: [rxio/src/entity/entity-base.ts:105](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-base.ts#L105)

实体唯一标识符
自动生成的UUID，作为主键

#### Implementation of

[`IEntity`](/api/rxio/interfaces/IEntity.md).[`id`](/api/rxio/interfaces/IEntity.md#id)

---

### remove \{#remove\}

```ts
remove: () => Promise<EntityBase<Id>>;
```

Defined in: [rxio/src/entity/entity-base.ts:201](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-base.ts#L201)

删除

#### Returns

`Promise`&lt;`EntityBase`&lt;`Id`&gt;&gt;

---

### reset \{#reset\}

```ts
reset: () => void;
```

Defined in: [rxio/src/entity/entity-base.ts:205](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-base.ts#L205)

重置数据

#### Returns

`void`

---

### save \{#save\}

```ts
save: () => Promise<EntityBase<Id>>;
```

Defined in: [rxio/src/entity/entity-base.ts:214](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-base.ts#L214)

保存实体。

#### Returns

`Promise`&lt;`EntityBase`&lt;`Id`&gt;&gt;

#### Remarks

本入口不持有事务执行器，会重新进入适配器队列。
事务回调中等待本方法会等待当前事务结束；请改用 [TransactionExecutor.getRepository](/api/rxio/interfaces/TransactionExecutor.md#getrepository)。
完整正反例见 [RxDBAdapterLocalBase.transaction](/api/rxio/classes/RxDBAdapterLocalBase.md#transaction)。

---

### updatedAt \{#updatedat\}

```ts
readonly updatedAt: Date;
```

Defined in: [rxio/src/entity/entity-base.ts:117](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-base.ts#L117)

更新时间
实体创建或更新时自动设置为当前时间

#### Implementation of

[`IEntity`](/api/rxio/interfaces/IEntity.md).[`updatedAt`](/api/rxio/interfaces/IEntity.md#updatedat)

---

### updatedBy? \{#updatedby\}

```ts
readonly updatedBy?: `${string}-${string}-${string}-${string}-${string}` | null;
```

Defined in: [rxio/src/entity/entity-base.ts:129](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-base.ts#L129)

更新者ID
记录最后更新此实体的用户ID

#### Implementation of

[`IEntity`](/api/rxio/interfaces/IEntity.md).[`updatedBy`](/api/rxio/interfaces/IEntity.md#updatedby)

---

### count \{#count\}

```ts
static count: <T>(this, options) => Observable<number>;
```

Defined in: [rxio/src/entity/entity-base.ts:193](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-base.ts#L193)

查询实体数量

#### Type Parameters

| Type Parameter                                                                             |
| ------------------------------------------------------------------------------------------ |
| `T` _extends_ `EntityBase`&lt;[`RxDBEntityId`](/api/rxio/type-aliases/RxDBEntityId.md)&gt; |

#### Parameters

| Parameter | Type                                                                        | Description               |
| --------- | --------------------------------------------------------------------------- | ------------------------- |
| `this`    | new () => `T`                                                               | -                         |
| `options` | [`CountOptions`](/api/rxio/interfaces/CountOptions.md)&lt;new () => `T`&gt; | 查询选项，包含 where 条件 |

#### Returns

`Observable`&lt;`number`&gt;

Observable 包装的数量

---

### find \{#find\}

```ts
static find: <T>(this, options) => Observable<T[]>;
```

Defined in: [rxio/src/entity/entity-base.ts:163](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-base.ts#L163)

查询多个实体

#### Type Parameters

| Type Parameter                                                                             |
| ------------------------------------------------------------------------------------------ |
| `T` _extends_ `EntityBase`&lt;[`RxDBEntityId`](/api/rxio/type-aliases/RxDBEntityId.md)&gt; |

#### Parameters

| Parameter | Type                                                                      | Description                                 |
| --------- | ------------------------------------------------------------------------- | ------------------------------------------- |
| `this`    | new () => `T`                                                             | -                                           |
| `options` | [`FindOptions`](/api/rxio/interfaces/FindOptions.md)&lt;new () => `T`&gt; | 查询选项，包含 where 条件、limit、offset 等 |

#### Returns

`Observable`&lt;`T`[]&gt;

Observable 包装的实体实例数组

---

### findAll \{#findall\}

```ts
static findAll: <T>(this, options) => Observable<T[]>;
```

Defined in: [rxio/src/entity/entity-base.ts:173](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-base.ts#L173)

查询所有实体

#### Type Parameters

| Type Parameter                                                                             |
| ------------------------------------------------------------------------------------------ |
| `T` _extends_ `EntityBase`&lt;[`RxDBEntityId`](/api/rxio/type-aliases/RxDBEntityId.md)&gt; |

#### Parameters

| Parameter | Type                                                                            | Description                                   |
| --------- | ------------------------------------------------------------------------------- | --------------------------------------------- |
| `this`    | new () => `T`                                                                   | -                                             |
| `options` | [`FindAllOptions`](/api/rxio/interfaces/FindAllOptions.md)&lt;new () => `T`&gt; | 查询选项，包含 where 条件和排序（不限制数量） |

#### Returns

`Observable`&lt;`T`[]&gt;

Observable 包装的实体实例数组

---

### findByCursor \{#findbycursor\}

```ts
static findByCursor: <T>(this, options) => Observable<T[]>;
```

Defined in: [rxio/src/entity/entity-base.ts:183](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-base.ts#L183)

通过游标进行分页查询

#### Type Parameters

| Type Parameter                                                                             |
| ------------------------------------------------------------------------------------------ |
| `T` _extends_ `EntityBase`&lt;[`RxDBEntityId`](/api/rxio/type-aliases/RxDBEntityId.md)&gt; |

#### Parameters

| Parameter | Type                                                                                      | Description                                   |
| --------- | ----------------------------------------------------------------------------------------- | --------------------------------------------- |
| `this`    | new () => `T`                                                                             | -                                             |
| `options` | [`FindByCursorOptions`](/api/rxio/interfaces/FindByCursorOptions.md)&lt;new () => `T`&gt; | 游标分页选项，包含 orderBy、before/after 游标 |

#### Returns

`Observable`&lt;`T`[]&gt;

Observable 包装的实体实例数组

---

### findOne \{#findone\}

```ts
static findOne: <T>(this, options) => Observable<T | null>;
```

Defined in: [rxio/src/entity/entity-base.ts:143](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-base.ts#L143)

查找一个实体

#### Type Parameters

| Type Parameter                                                                             |
| ------------------------------------------------------------------------------------------ |
| `T` _extends_ `EntityBase`&lt;[`RxDBEntityId`](/api/rxio/type-aliases/RxDBEntityId.md)&gt; |

#### Parameters

| Parameter | Type                                                                            | Description               |
| --------- | ------------------------------------------------------------------------------- | ------------------------- |
| `this`    | new () => `T`                                                                   | -                         |
| `options` | [`FindOneOptions`](/api/rxio/interfaces/FindOneOptions.md)&lt;new () => `T`&gt; | 查询选项，包含 where 条件 |

#### Returns

`Observable`&lt;`T` \| `null`&gt;

Observable 包装的实体实例或 null

---

### findOneOrFail \{#findoneorfail\}

```ts
static findOneOrFail: <T>(this, options) => Observable<T>;
```

Defined in: [rxio/src/entity/entity-base.ts:153](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-base.ts#L153)

查找一个实体，查不到就抛出错误

#### Type Parameters

| Type Parameter                                                                             |
| ------------------------------------------------------------------------------------------ |
| `T` _extends_ `EntityBase`&lt;[`RxDBEntityId`](/api/rxio/type-aliases/RxDBEntityId.md)&gt; |

#### Parameters

| Parameter | Type                                                                                        | Description               |
| --------- | ------------------------------------------------------------------------------------------- | ------------------------- |
| `this`    | new () => `T`                                                                               | -                         |
| `options` | [`FindOneOrFailOptions`](/api/rxio/interfaces/FindOneOrFailOptions.md)&lt;new () => `T`&gt; | 查询选项，包含 where 条件 |

#### Returns

`Observable`&lt;`T`&gt;

Observable 包装的实体实例

---

### get \{#get\}

```ts
static get: <T>(this, id) => Observable<T>;
```

Defined in: [rxio/src/entity/entity-base.ts:136](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-base.ts#L136)

根据 id 获取实体

#### Type Parameters

| Type Parameter                                                                             |
| ------------------------------------------------------------------------------------------ |
| `T` _extends_ `EntityBase`&lt;[`RxDBEntityId`](/api/rxio/type-aliases/RxDBEntityId.md)&gt; |

#### Parameters

| Parameter | Type          | Description      |
| --------- | ------------- | ---------------- |
| `this`    | new () => `T` | -                |
| `id`      | `T`\[`"id"`\] | 实体的唯一标识符 |

#### Returns

`Observable`&lt;`T`&gt;

Observable 包装的实体实例
