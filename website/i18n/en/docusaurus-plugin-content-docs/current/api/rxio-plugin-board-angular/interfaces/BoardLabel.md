# BoardLabel

Defined in: [rxio-plugin-board/dist/entities/board-label.entity.d.ts:9](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/dist/entities/board-label.entity.d.ts#L9)

`BoardLabel` —— 板级标签定义：板内唯一的名字 + 颜色，任务以多对多引用（US-536）。

## Remarks

唯一约束 `(boardId, name)` 精确比较、保留大小写（`normalized` 为假），
同板重名与异板同名都在存储层给出确定语义：前者拒绝、后者允许。

## Extends

- [`EntityBase`](/api/rxio/classes/EntityBase.md)

## Properties

### boardId \{#boardid\}

```ts
boardId: `${string}-${string}-${string}-${string}-${string}`;
```

Defined in: [rxio-plugin-board/dist/entities/board-label.entity.d.ts:10](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/dist/entities/board-label.entity.d.ts#L10)

---

### color \{#color\}

```ts
color: string;
```

Defined in: [rxio-plugin-board/dist/entities/board-label.entity.d.ts:12](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/dist/entities/board-label.entity.d.ts#L12)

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

### name \{#name\}

```ts
name: string;
```

Defined in: [rxio-plugin-board/dist/entities/board-label.entity.d.ts:11](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/dist/entities/board-label.entity.d.ts#L11)

---

### remove \{#remove\}

```ts
remove: () => Promise<BoardLabel>;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:97](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/dist/entity/entity-base.d.ts#L97)

删除

#### Returns

`Promise`&lt;`BoardLabel`&gt;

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
save: () => Promise<BoardLabel>;
```

Defined in: [rxio/dist/entity/entity-base.d.ts:110](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/dist/entity/entity-base.d.ts#L110)

保存实体。

#### Returns

`Promise`&lt;`BoardLabel`&gt;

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
