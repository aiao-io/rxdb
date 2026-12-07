# Column

Defined in: [rxio-plugin-board/dist/entities/column.entity.d.ts:10](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/dist/entities/column.entity.d.ts#L10)

`Column` —— 看板的列：以 `boardId` 为分组字段的排序域（板内拖列）。

## Remarks

`board_id` 非空外键 + RESTRICT 默认级联：删板被应用层删除服务先行清空列，直连 SQL 删板仍被外键拦下。
`column.board_id` 的「创建后不可改」由领域服务入口守住（US-534 技术笔记），本实体不承诺存储层拒绝。
`(boardId, sortOrder)` 索引服务板内列序与删板清单（存储层不为外键自动建索引）。

## Extends

- [`EntityBase`](/api/rxio/classes/EntityBase.md)

## Implements

- [`ISortableEntity`](/api/rxio/interfaces/ISortableEntity.md)

## Properties

### boardId \{#boardid\}

```ts
boardId: `${string}-${string}-${string}-${string}-${string}`;
```

Defined in: [rxio-plugin-board/dist/entities/column.entity.d.ts:11](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/dist/entities/column.entity.d.ts#L11)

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
remove: () => Promise<Column>;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:97](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/dist/entity/entity-base.d.ts#L97)

删除

#### Returns

`Promise`&lt;`Column`&gt;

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
save: () => Promise<Column>;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:110](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/dist/entity/entity-base.d.ts#L110)

保存实体。

#### Returns

`Promise`&lt;`Column`&gt;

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

Defined in: [rxio-plugin-board/dist/entities/column.entity.d.ts:13](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/dist/entities/column.entity.d.ts#L13)

排序键，非空

#### Implementation of

`ISortableEntity.sortOrder`

---

### title \{#title\}

```ts
title: string;
```

Defined in: [rxio-plugin-board/dist/entities/column.entity.d.ts:12](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/dist/entities/column.entity.d.ts#L12)

---

### updatedAt \{#updatedat\}

```ts
readonly updatedAt: Date;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:41](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/dist/entity/entity-base.d.ts#L41)

更新时间
实体创建或更新时自动设置为当前时间

#### Inherited from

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
