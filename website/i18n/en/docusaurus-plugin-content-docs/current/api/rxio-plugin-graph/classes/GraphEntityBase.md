# GraphEntityBase

Defined in: [rxio-plugin-graph/src/GraphEntityBase.ts:26](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-plugin-graph/src/GraphEntityBase.ts#L26)

图实体装饰器配置
定义了图结构所需的边关系和遍历能力

## Extends

- [`EntityBase`](/api/rxio/classes/EntityBase.md)

## Constructors

### Constructor

```ts
new GraphEntityBase(initData?): GraphEntityBase;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:117](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio/dist/entity/entity-base.d.ts#L117)

实体基类构造函数
子类会通过 Entity 装饰器增强此构造函数

#### Parameters

| Parameter   | Type      |
| ----------- | --------- |
| `initData?` | `unknown` |

#### Returns

`GraphEntityBase`

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`constructor`](/api/rxio/classes/EntityBase.md#constructor)

## Properties

### createdAt \{#createdat\}

```ts
readonly createdAt: Date;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:36](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio/dist/entity/entity-base.d.ts#L36)

创建时间
实体创建时自动设置为当前时间

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`createdAt`](/api/rxio/classes/EntityBase.md#createdat)

---

### createdBy? \{#createdby\}

```ts
readonly createdBy?: `${string}-${string}-${string}-${string}-${string}` | null;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:46](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio/dist/entity/entity-base.d.ts#L46)

创建者ID
记录创建此实体的用户ID

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`createdBy`](/api/rxio/classes/EntityBase.md#createdby)

---

### id \{#id\}

```ts
readonly id: `${string}-${string}-${string}-${string}-${string}`;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:31](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio/dist/entity/entity-base.d.ts#L31)

实体唯一标识符
自动生成的UUID，作为主键

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`id`](/api/rxio/classes/EntityBase.md#id)

---

### remove \{#remove\}

```ts
remove: () => Promise<GraphEntityBase>;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:97](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio/dist/entity/entity-base.d.ts#L97)

删除

#### Returns

`Promise`&lt;`GraphEntityBase`&gt;

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`remove`](/api/rxio/classes/EntityBase.md#remove)

---

### reset \{#reset\}

```ts
reset: () => void;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:101](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio/dist/entity/entity-base.d.ts#L101)

重置数据

#### Returns

`void`

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`reset`](/api/rxio/classes/EntityBase.md#reset)

---

### save \{#save\}

```ts
save: () => Promise<GraphEntityBase>;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:110](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio/dist/entity/entity-base.d.ts#L110)

保存实体。

#### Returns

`Promise`&lt;`GraphEntityBase`&gt;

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

Defined in: [rxio/dist/entity/entity-base.d.ts:41](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio/dist/entity/entity-base.d.ts#L41)

更新时间
实体创建或更新时自动设置为当前时间

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`updatedAt`](/api/rxio/classes/EntityBase.md#updatedat)

---

### updatedBy? \{#updatedby\}

```ts
readonly updatedBy?: `${string}-${string}-${string}-${string}-${string}` | null;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:51](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio/dist/entity/entity-base.d.ts#L51)

更新者ID
记录最后更新此实体的用户ID

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`updatedBy`](/api/rxio/classes/EntityBase.md#updatedby)

---

### addEdge \{#addedge\}

```ts
static addEdge: <T>(this, from, to, weight?, properties?) => Promise<void>;
```

Defined in: [rxio-plugin-graph/src/GraphEntityBase.ts:124](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-plugin-graph/src/GraphEntityBase.ts#L124)

添加边

#### Type Parameters

| Type Parameter                  |
| ------------------------------- |
| `T` _extends_ `GraphEntityBase` |

#### Parameters

| Parameter     | Type                                                                                                         | Description    |
| ------------- | ------------------------------------------------------------------------------------------------------------ | -------------- |
| `this`        | new () => `T`                                                                                                | -              |
| `from`        | `T`                                                                                                          | 起始节点       |
| `to`          | `T`                                                                                                          | 目标节点       |
| `weight?`     | `number` \| `null`                                                                                           | 边权重（可选） |
| `properties?` | \| [`GraphEdgePropertiesRecord`](/api/rxio-plugin-graph/type-aliases/GraphEdgePropertiesRecord.md) \| `null` | 边属性（可选） |

#### Returns

`Promise`&lt;`void`&gt;

#### Example

```typescript
const userA = new User();
const userB = new User();
await User.addEdge(userA, userB, 8, { category: 'colleague' });
```

---

### count \{#count\}

```ts
static count: <T>(this, options) => Observable<number>;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:93](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio/dist/entity/entity-base.d.ts#L93)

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

### countNeighbors \{#countneighbors\}

```ts
static countNeighbors: <T, U>(this, options) => Promise<number>;
```

Defined in: [rxio-plugin-graph/src/GraphEntityBase.ts:68](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-plugin-graph/src/GraphEntityBase.ts#L68)

统计邻居节点数量

#### Type Parameters

| Type Parameter                  | Default type |
| ------------------------------- | ------------ |
| `T` _extends_ `GraphEntityBase` | -            |
| `U` _extends_ `object`          | `object`     |

#### Parameters

| Parameter | Type                                                                                                                                                                                                  | Description  |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| `this`    | new () => `T`                                                                                                                                                                                         | -            |
| `options` | [`FindNeighborsOptions`](/api/rxio-plugin-graph/interfaces/FindNeighborsOptions.md)&lt;new () => `T`, [`GraphWhere`](/api/rxio-plugin-graph/type-aliases/GraphWhere.md)&lt;new () => `T`&gt;, `U`&gt; | 邻居查询选项 |

#### Returns

`Promise`&lt;`number`&gt;

邻居数量 Promise

#### Example

```typescript
// 统计好友数量
User.countNeighbors$({ entityId: 'user1', level: 1 }).subscribe(count => {
  console.log(`好友数: ${count}`);
});
```

---

### countNeighbors$ \{#countneighbors-1\}

```ts
static countNeighbors$: <T, U>(this, options) => Observable<number>;
```

Defined in: [rxio-plugin-graph/src/GraphEntityBase.ts:74](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-plugin-graph/src/GraphEntityBase.ts#L74)

统计邻居节点数量的响应式版本。

#### Type Parameters

| Type Parameter                  | Default type |
| ------------------------------- | ------------ |
| `T` _extends_ `GraphEntityBase` | -            |
| `U` _extends_ `object`          | `object`     |

#### Parameters

| Parameter | Type                                                                                                                                                                                                  |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `this`    | new () => `T`                                                                                                                                                                                         |
| `options` | [`FindNeighborsOptions`](/api/rxio-plugin-graph/interfaces/FindNeighborsOptions.md)&lt;new () => `T`, [`GraphWhere`](/api/rxio-plugin-graph/type-aliases/GraphWhere.md)&lt;new () => `T`&gt;, `U`&gt; |

#### Returns

`Observable`&lt;`number`&gt;

---

### find \{#find\}

```ts
static find: <T>(this, options) => Observable<T[]>;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:75](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio/dist/entity/entity-base.d.ts#L75)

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

Defined in: [rxio/dist/entity/entity-base.d.ts:81](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio/dist/entity/entity-base.d.ts#L81)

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

Defined in: [rxio/dist/entity/entity-base.d.ts:87](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio/dist/entity/entity-base.d.ts#L87)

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

### findNeighbors \{#findneighbors\}

```ts
static findNeighbors: <T, U>(this, options) => Promise<GraphQueryResult<NeighborResult<new () => T, GraphEdgeInfoType<U>>>>;
```

Defined in: [rxio-plugin-graph/src/GraphEntityBase.ts:43](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-plugin-graph/src/GraphEntityBase.ts#L43)

查询邻居节点（带边信息）

#### Type Parameters

| Type Parameter                  | Default type |
| ------------------------------- | ------------ |
| `T` _extends_ `GraphEntityBase` | -            |
| `U` _extends_ `object`          | `object`     |

#### Parameters

| Parameter | Type                                                                                                                                                                                                  | Description                              |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| `this`    | new () => `T`                                                                                                                                                                                         | -                                        |
| `options` | [`FindNeighborsOptions`](/api/rxio-plugin-graph/interfaces/FindNeighborsOptions.md)&lt;new () => `T`, [`GraphWhere`](/api/rxio-plugin-graph/type-aliases/GraphWhere.md)&lt;new () => `T`&gt;, `U`&gt; | 邻居查询选项，包含起始节点、方向、跳数等 |

#### Returns

`Promise`&lt;[`GraphQueryResult`](/api/rxio-plugin-graph/type-aliases/GraphQueryResult.md)&lt;[`NeighborResult`](/api/rxio-plugin-graph/interfaces/NeighborResult.md)&lt;new () => `T`, [`GraphEdgeInfoType`](/api/rxio-plugin-graph/type-aliases/GraphEdgeInfoType.md)&lt;`U`&gt;&gt;&gt;&gt;

邻居结果 Promise

#### Example

```typescript
// 查询直接好友
User.findNeighbors$({ entityId: 'user1', level: 1 }).subscribe(neighbors => {
  neighbors.forEach(n => {
    console.log(n.node.name, n.edge.weight, n.level);
  });
});
```

---

### findNeighbors$ \{#findneighbors-1\}

```ts
static findNeighbors$: <T, U>(this, options) => Observable<GraphQueryResult<NeighborResult<new () => T, GraphEdgeInfoType<U>>>>;
```

Defined in: [rxio-plugin-graph/src/GraphEntityBase.ts:49](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-plugin-graph/src/GraphEntityBase.ts#L49)

查询邻居节点的响应式版本。

#### Type Parameters

| Type Parameter                  | Default type |
| ------------------------------- | ------------ |
| `T` _extends_ `GraphEntityBase` | -            |
| `U` _extends_ `object`          | `object`     |

#### Parameters

| Parameter | Type                                                                                                                                                                                                  |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `this`    | new () => `T`                                                                                                                                                                                         |
| `options` | [`FindNeighborsOptions`](/api/rxio-plugin-graph/interfaces/FindNeighborsOptions.md)&lt;new () => `T`, [`GraphWhere`](/api/rxio-plugin-graph/type-aliases/GraphWhere.md)&lt;new () => `T`&gt;, `U`&gt; |

#### Returns

`Observable`&lt;[`GraphQueryResult`](/api/rxio-plugin-graph/type-aliases/GraphQueryResult.md)&lt;[`NeighborResult`](/api/rxio-plugin-graph/interfaces/NeighborResult.md)&lt;new () => `T`, [`GraphEdgeInfoType`](/api/rxio-plugin-graph/type-aliases/GraphEdgeInfoType.md)&lt;`U`&gt;&gt;&gt;&gt;

---

### findOne \{#findone\}

```ts
static findOne: <T>(this, options) => Observable<T | null>;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:63](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio/dist/entity/entity-base.d.ts#L63)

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

Defined in: [rxio/dist/entity/entity-base.d.ts:69](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio/dist/entity/entity-base.d.ts#L69)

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

### findPaths \{#findpaths\}

```ts
static findPaths: <T, U>(this, options) => Promise<GraphQueryResult<GraphPath<new () => T>>>;
```

Defined in: [rxio-plugin-graph/src/GraphEntityBase.ts:98](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-plugin-graph/src/GraphEntityBase.ts#L98)

查询两个节点之间的所有路径

#### Type Parameters

| Type Parameter                  | Default type |
| ------------------------------- | ------------ |
| `T` _extends_ `GraphEntityBase` | -            |
| `U` _extends_ `object`          | `object`     |

#### Parameters

| Parameter | Type                                                                                                                                                                                          | Description                              |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| `this`    | new () => `T`                                                                                                                                                                                 | -                                        |
| `options` | [`FindPathsOptions`](/api/rxio-plugin-graph/interfaces/FindPathsOptions.md)&lt;new () => `T`, [`GraphWhere`](/api/rxio-plugin-graph/type-aliases/GraphWhere.md)&lt;new () => `T`&gt;, `U`&gt; | 路径查询选项，包含起点、终点、深度限制等 |

#### Returns

`Promise`&lt;[`GraphQueryResult`](/api/rxio-plugin-graph/type-aliases/GraphQueryResult.md)&lt;[`GraphPath`](/api/rxio-plugin-graph/interfaces/GraphPath.md)&lt;new () => `T`&gt;&gt;&gt;

路径结果 Promise

#### Example

```typescript
// 查找城市间的路径
City.findPaths$({
  fromId: 'beijing',
  toId: 'shanghai',
  maxDepth: 5
}).subscribe(paths => {
  paths[0].nodes.forEach(city => console.log(city.name));
  console.log(`路径长度: ${paths[0].length}`);
});
```

---

### findPaths$ \{#findpaths-1\}

```ts
static findPaths$: <T, U>(this, options) => Observable<GraphQueryResult<GraphPath<new () => T>>>;
```

Defined in: [rxio-plugin-graph/src/GraphEntityBase.ts:104](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-plugin-graph/src/GraphEntityBase.ts#L104)

查询路径的响应式版本。

#### Type Parameters

| Type Parameter                  | Default type |
| ------------------------------- | ------------ |
| `T` _extends_ `GraphEntityBase` | -            |
| `U` _extends_ `object`          | `object`     |

#### Parameters

| Parameter | Type                                                                                                                                                                                          |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `this`    | new () => `T`                                                                                                                                                                                 |
| `options` | [`FindPathsOptions`](/api/rxio-plugin-graph/interfaces/FindPathsOptions.md)&lt;new () => `T`, [`GraphWhere`](/api/rxio-plugin-graph/type-aliases/GraphWhere.md)&lt;new () => `T`&gt;, `U`&gt; |

#### Returns

`Observable`&lt;[`GraphQueryResult`](/api/rxio-plugin-graph/type-aliases/GraphQueryResult.md)&lt;[`GraphPath`](/api/rxio-plugin-graph/interfaces/GraphPath.md)&lt;new () => `T`&gt;&gt;&gt;

---

### get \{#get\}

```ts
static get: <T>(this, id) => Observable<T>;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:57](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio/dist/entity/entity-base.d.ts#L57)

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

---

### removeEdge \{#removeedge\}

```ts
static removeEdge: <T>(this, from, to) => Promise<void>;
```

Defined in: [rxio-plugin-graph/src/GraphEntityBase.ts:143](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-plugin-graph/src/GraphEntityBase.ts#L143)

移除边

#### Type Parameters

| Type Parameter                  |
| ------------------------------- |
| `T` _extends_ `GraphEntityBase` |

#### Parameters

| Parameter | Type          | Description |
| --------- | ------------- | ----------- |
| `this`    | new () => `T` | -           |
| `from`    | `T`           | 起始节点    |
| `to`      | `T`           | 目标节点    |

#### Returns

`Promise`&lt;`void`&gt;

#### Example

```typescript
await User.removeEdge(userA, userB);
```
