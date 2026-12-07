# Task

Defined in: [rxio-plugin-board/dist/entities/task.entity.d.ts:11](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/dist/entities/task.entity.d.ts#L11)

`Task` —— 看板任务：以 `columnId` 为分组字段的排序域（列内手动排序）。

## Remarks

无独立 `board_id`：board 由所属列推导，单一真相源（US-534）。
`dueDate` 是纯日期串 `YYYY-MM-DD`，不经 `Date` / UTC 换算（US-536）；存储列 `due_date`。
标题与描述自首个持久化版本起声明 `searchable`，搜索插件从阶段 A 起维护索引（epic 首轮切片）。
存储层不为外键自动建索引：`(columnId, sortOrder)` 同时服务列渲染、组内默认排序与删列 / 删板清单。

## Extends

- [`EntityBase`](/api/rxio/classes/EntityBase.md)

## Implements

- [`ISortableEntity`](/api/rxio/interfaces/ISortableEntity.md)

## Properties

### columnId \{#columnid\}

```ts
columnId: `${string}-${string}-${string}-${string}-${string}`;
```

Defined in: [rxio-plugin-board/dist/entities/task.entity.d.ts:12](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/dist/entities/task.entity.d.ts#L12)

---

### createdAt \{#createdat\}

```ts
readonly createdAt: Date;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:36](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/dist/entity/entity-base.d.ts#L36)

创建时间
实体创建时自动设置为当前时间

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`createdAt`](/api/rxio/classes/EntityBase.md#createdat)

---

### createdBy? \{#createdby\}

```ts
readonly createdBy?: `${string}-${string}-${string}-${string}-${string}` | null;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:46](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/dist/entity/entity-base.d.ts#L46)

创建者ID
记录创建此实体的用户ID

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`createdBy`](/api/rxio/classes/EntityBase.md#createdby)

---

### description \{#description\}

```ts
description: string | null;
```

Defined in: [rxio-plugin-board/dist/entities/task.entity.d.ts:14](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/dist/entities/task.entity.d.ts#L14)

---

### dueDate \{#duedate\}

```ts
dueDate: string | null;
```

Defined in: [rxio-plugin-board/dist/entities/task.entity.d.ts:15](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/dist/entities/task.entity.d.ts#L15)

---

### id \{#id\}

```ts
readonly id: `${string}-${string}-${string}-${string}-${string}`;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:31](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/dist/entity/entity-base.d.ts#L31)

实体唯一标识符
自动生成的UUID，作为主键

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`id`](/api/rxio/classes/EntityBase.md#id)

---

### remove \{#remove\}

```ts
remove: () => Promise<Task>;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:97](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/dist/entity/entity-base.d.ts#L97)

删除

#### Returns

`Promise`&lt;`Task`&gt;

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`remove`](/api/rxio/classes/EntityBase.md#remove)

---

### reset \{#reset\}

```ts
reset: () => void;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:101](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/dist/entity/entity-base.d.ts#L101)

重置数据

#### Returns

`void`

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`reset`](/api/rxio/classes/EntityBase.md#reset)

---

### save \{#save\}

```ts
save: () => Promise<Task>;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:110](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/dist/entity/entity-base.d.ts#L110)

保存实体。

#### Returns

`Promise`&lt;`Task`&gt;

#### Remarks

本入口不持有事务执行器，会重新进入适配器队列。
事务回调中等待本方法会等待当前事务结束；请改用 [TransactionExecutor.getRepository](/api/rxio/interfaces/TransactionExecutor.md#getrepository)。
完整正反例见 [RxDBAdapterLocalBase.transaction](/api/rxio/classes/RxDBAdapterLocalBase.md#transaction)。

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`save`](/api/rxio/classes/EntityBase.md#save)

---

### sortOrder \{#sortorder\}

```ts
sortOrder: string;
```

Defined in: [rxio-plugin-board/dist/entities/task.entity.d.ts:16](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/dist/entities/task.entity.d.ts#L16)

排序键，非空

#### Implementation of

`ISortableEntity.sortOrder`

---

### title \{#title\}

```ts
title: string;
```

Defined in: [rxio-plugin-board/dist/entities/task.entity.d.ts:13](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/dist/entities/task.entity.d.ts#L13)

---

### updatedAt \{#updatedat\}

```ts
readonly updatedAt: Date;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:41](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/dist/entity/entity-base.d.ts#L41)

更新时间
实体创建或更新时自动设置为当前时间

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`updatedAt`](/api/rxio/classes/EntityBase.md#updatedat)

---

### updatedBy? \{#updatedby\}

```ts
readonly updatedBy?: `${string}-${string}-${string}-${string}-${string}` | null;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:51](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/dist/entity/entity-base.d.ts#L51)

更新者ID
记录最后更新此实体的用户ID

#### Inherited from

[`EntityBase`](/api/rxio/classes/EntityBase.md).[`updatedBy`](/api/rxio/classes/EntityBase.md#updatedby)
