---
sidebar_label: 'TreeAdjacencyListEntityBase⟨Id⟩'
---

# TreeAdjacencyListEntityBase`<Id>`

Defined in: [rxio-plugin-tree/src/entity/tree-entity-base.ts:46](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-tree/src/entity/tree-entity-base.ts#L46)

树形实体装饰器配置
定义了树形结构所需的父子关系

## Extends

- [`EntityBase`](/api/rxio/classes/EntityBase.md)&lt;`Id`&gt;

## Type Parameters

| Type Parameter                                                                                         | Default type                             |
| ------------------------------------------------------------------------------------------------------ | ---------------------------------------- |
| <a id="type-parameter-id"></a> `Id` _extends_ [`RxDBEntityId`](/api/rxio/type-aliases/RxDBEntityId.md) | [`UUID`](/api/rxio/type-aliases/UUID.md) |

## Implements

- [`ITreeEntity`](/api/rxio-plugin-tree/interfaces/ITreeEntity.md)

## Constructors

### Constructor

```ts
new TreeAdjacencyListEntityBase<Id>(initData?): TreeAdjacencyListEntityBase<Id>;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:117](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio/dist/entity/entity-base.d.ts#L117)

实体基类构造函数
子类会通过 Entity 装饰器增强此构造函数

#### Parameters

| Parameter   | Type      |
| ----------- | --------- |
| `initData?` | `unknown` |

#### Returns

`TreeAdjacencyListEntityBase`&lt;`Id`&gt;

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`constructor`](/api/rxio/classes/EntityBase.md#constructor)

## Properties

### createdAt \{#createdat\}

```ts
readonly createdAt: Date;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:36](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio/dist/entity/entity-base.d.ts#L36)

创建时间
实体创建时自动设置为当前时间

#### Implementation of

[`ITreeEntity`](/api/rxio-plugin-tree/interfaces/ITreeEntity.md).[`createdAt`](/api/rxio-plugin-tree/interfaces/ITreeEntity.md#createdat)

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`createdAt`](/api/rxio/classes/EntityBase.md#createdat)

---

### createdBy? \{#createdby\}

```ts
readonly createdBy?: `${string}-${string}-${string}-${string}-${string}` | null;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:46](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio/dist/entity/entity-base.d.ts#L46)

创建者ID
记录创建此实体的用户ID

#### Implementation of

[`ITreeEntity`](/api/rxio-plugin-tree/interfaces/ITreeEntity.md).[`createdBy`](/api/rxio-plugin-tree/interfaces/ITreeEntity.md#createdby)

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`createdBy`](/api/rxio/classes/EntityBase.md#createdby)

---

### hasChildren? \{#haschildren\}

```ts
hasChildren?: boolean | null;
```

Defined in: [rxio-plugin-tree/src/entity/tree-entity-base.ts:59](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-tree/src/entity/tree-entity-base.ts#L59)

是否有子节点，由数据库计算属性自动填充。
`declare` 因为它是 metadata 注入的计算属性，class 不需要初始化。

#### Implementation of

[`ITreeEntity`](/api/rxio-plugin-tree/interfaces/ITreeEntity.md).[`hasChildren`](/api/rxio-plugin-tree/interfaces/ITreeEntity.md#haschildren)

---

### id \{#id\}

```ts
readonly id: Id;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:31](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio/dist/entity/entity-base.d.ts#L31)

实体唯一标识符
自动生成的UUID，作为主键

#### Implementation of

[`ITreeEntity`](/api/rxio-plugin-tree/interfaces/ITreeEntity.md).[`id`](/api/rxio-plugin-tree/interfaces/ITreeEntity.md#id)

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`id`](/api/rxio/classes/EntityBase.md#id)

---

### parentId? \{#parentid\}

```ts
parentId?: Id | null;
```

Defined in: [rxio-plugin-tree/src/entity/tree-entity-base.ts:53](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-tree/src/entity/tree-entity-base.ts#L53)

父节点ID

#### Implementation of

[`ITreeEntity`](/api/rxio-plugin-tree/interfaces/ITreeEntity.md).[`parentId`](/api/rxio-plugin-tree/interfaces/ITreeEntity.md#parentid)

---

### remove \{#remove\}

```ts
remove: () => Promise<TreeAdjacencyListEntityBase<Id>>;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:97](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio/dist/entity/entity-base.d.ts#L97)

删除

#### Returns

`Promise`&lt;`TreeAdjacencyListEntityBase`&lt;`Id`&gt;&gt;

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`remove`](/api/rxio/classes/EntityBase.md#remove)

---

### reset \{#reset\}

```ts
reset: () => void;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:101](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio/dist/entity/entity-base.d.ts#L101)

重置数据

#### Returns

`void`

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`reset`](/api/rxio/classes/EntityBase.md#reset)

---

### save \{#save\}

```ts
save: () => Promise<TreeAdjacencyListEntityBase<Id>>;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:110](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio/dist/entity/entity-base.d.ts#L110)

保存实体。

#### Returns

`Promise`&lt;`TreeAdjacencyListEntityBase`&lt;`Id`&gt;&gt;

#### Remarks

本入口不持有事务执行器，会重新进入适配器队列。
事务回调中等待本方法会等待当前事务结束；请改用 [TransactionExecutor.getRepository](/api/rxio/interfaces/TransactionExecutor.md#getrepository)。
完整正反例见 [RxDBAdapterLocalBase.transaction](/api/rxio/classes/RxDBAdapterLocalBase.md#transaction)。

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`save`](/api/rxio/classes/EntityBase.md#save)

---

### updatedAt \{#updatedat\}

```ts
readonly updatedAt: Date;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:41](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio/dist/entity/entity-base.d.ts#L41)

更新时间
实体创建或更新时自动设置为当前时间

#### Implementation of

[`ITreeEntity`](/api/rxio-plugin-tree/interfaces/ITreeEntity.md).[`updatedAt`](/api/rxio-plugin-tree/interfaces/ITreeEntity.md#updatedat)

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`updatedAt`](/api/rxio/classes/EntityBase.md#updatedat)

---

### updatedBy? \{#updatedby\}

```ts
readonly updatedBy?: `${string}-${string}-${string}-${string}-${string}` | null;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:51](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio/dist/entity/entity-base.d.ts#L51)

更新者ID
记录最后更新此实体的用户ID

#### Implementation of

[`ITreeEntity`](/api/rxio-plugin-tree/interfaces/ITreeEntity.md).[`updatedBy`](/api/rxio-plugin-tree/interfaces/ITreeEntity.md#updatedby)

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`updatedBy`](/api/rxio/classes/EntityBase.md#updatedby)

---

### count \{#count\}

```ts
static count: <T>(this, options) => Observable<number>;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:93](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio/dist/entity/entity-base.d.ts#L93)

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

### countAncestors \{#countancestors\}

```ts
static countAncestors: <T>(this, options) => Observable<number>;
```

Defined in: [rxio-plugin-tree/src/entity/tree-entity-base.ts:96](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-tree/src/entity/tree-entity-base.ts#L96)

统计祖先节点数量

#### Type Parameters

| Type Parameter                                                                                              |
| ----------------------------------------------------------------------------------------------------------- |
| `T` _extends_ `TreeAdjacencyListEntityBase`&lt;[`RxDBEntityId`](/api/rxio/type-aliases/RxDBEntityId.md)&gt; |

#### Parameters

| Parameter | Type                                                                                          | Description                    |
| --------- | --------------------------------------------------------------------------------------------- | ------------------------------ |
| `this`    | new () => `T`                                                                                 | -                              |
| `options` | [`FindTreeOptions`](/api/rxio-plugin-tree/interfaces/FindTreeOptions.md)&lt;new () => `T`&gt; | 查询选项，包含实体ID和层级深度 |

#### Returns

`Observable`&lt;`number`&gt;

Observable 包装的祖先节点数量

---

### countDescendants \{#countdescendants\}

```ts
static countDescendants: <T>(this, options) => Observable<number>;
```

Defined in: [rxio-plugin-tree/src/entity/tree-entity-base.ts:76](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-tree/src/entity/tree-entity-base.ts#L76)

统计子孙节点数量

#### Type Parameters

| Type Parameter                                                                                              |
| ----------------------------------------------------------------------------------------------------------- |
| `T` _extends_ `TreeAdjacencyListEntityBase`&lt;[`RxDBEntityId`](/api/rxio/type-aliases/RxDBEntityId.md)&gt; |

#### Parameters

| Parameter | Type                                                                                          | Description                    |
| --------- | --------------------------------------------------------------------------------------------- | ------------------------------ |
| `this`    | new () => `T`                                                                                 | -                              |
| `options` | [`FindTreeOptions`](/api/rxio-plugin-tree/interfaces/FindTreeOptions.md)&lt;new () => `T`&gt; | 查询选项，包含实体ID和层级深度 |

#### Returns

`Observable`&lt;`number`&gt;

Observable 包装的子孙节点数量

---

### find \{#find\}

```ts
static find: <T>(this, options) => Observable<T[]>;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:75](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio/dist/entity/entity-base.d.ts#L75)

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

Defined in: [rxio/dist/entity/entity-base.d.ts:81](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio/dist/entity/entity-base.d.ts#L81)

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

### findAncestors \{#findancestors\}

```ts
static findAncestors: <T>(this, options) => Observable<T[]>;
```

Defined in: [rxio-plugin-tree/src/entity/tree-entity-base.ts:86](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-tree/src/entity/tree-entity-base.ts#L86)

查询所有祖先节点

#### Type Parameters

| Type Parameter                                                                                              |
| ----------------------------------------------------------------------------------------------------------- |
| `T` _extends_ `TreeAdjacencyListEntityBase`&lt;[`RxDBEntityId`](/api/rxio/type-aliases/RxDBEntityId.md)&gt; |

#### Parameters

| Parameter | Type                                                                                          | Description                    |
| --------- | --------------------------------------------------------------------------------------------- | ------------------------------ |
| `this`    | new () => `T`                                                                                 | -                              |
| `options` | [`FindTreeOptions`](/api/rxio-plugin-tree/interfaces/FindTreeOptions.md)&lt;new () => `T`&gt; | 查询选项，包含实体ID和层级深度 |

#### Returns

`Observable`&lt;`T`[]&gt;

Observable 包装的祖先节点数组

---

### findByCursor \{#findbycursor\}

```ts
static findByCursor: <T>(this, options) => Observable<T[]>;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:87](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio/dist/entity/entity-base.d.ts#L87)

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

### findDescendants \{#finddescendants\}

```ts
static findDescendants: <T>(this, options) => Observable<T[]>;
```

Defined in: [rxio-plugin-tree/src/entity/tree-entity-base.ts:66](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-tree/src/entity/tree-entity-base.ts#L66)

查询所有子孙节点

#### Type Parameters

| Type Parameter                                                                                              |
| ----------------------------------------------------------------------------------------------------------- |
| `T` _extends_ `TreeAdjacencyListEntityBase`&lt;[`RxDBEntityId`](/api/rxio/type-aliases/RxDBEntityId.md)&gt; |

#### Parameters

| Parameter | Type                                                                                          | Description                    |
| --------- | --------------------------------------------------------------------------------------------- | ------------------------------ |
| `this`    | new () => `T`                                                                                 | -                              |
| `options` | [`FindTreeOptions`](/api/rxio-plugin-tree/interfaces/FindTreeOptions.md)&lt;new () => `T`&gt; | 查询选项，包含实体ID和层级深度 |

#### Returns

`Observable`&lt;`T`[]&gt;

Observable 包装的子孙节点数组

---

### findOne \{#findone\}

```ts
static findOne: <T>(this, options) => Observable<T | null>;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:63](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio/dist/entity/entity-base.d.ts#L63)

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

Defined in: [rxio/dist/entity/entity-base.d.ts:69](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio/dist/entity/entity-base.d.ts#L69)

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

Defined in: [rxio/dist/entity/entity-base.d.ts:57](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio/dist/entity/entity-base.d.ts#L57)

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
