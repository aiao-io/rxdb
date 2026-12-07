# ITreeEntity

Defined in: [rxio-plugin-tree/src/entity/tree-entity.interface.ts:8](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-plugin-tree/src/entity/tree-entity.interface.ts#L8)

实体基础接口
定义所有实体共有的基本属性，为了能更好地与远程数据同步
所有实体类都应该实现这个接口

## Extends

- [`IEntity`](/api/rxio/interfaces/IEntity.md)

## Extended by

- [`ISortableTreeEntity`](/api/rxio-plugin-tree/interfaces/ISortableTreeEntity.md)

## Properties

### createdAt \{#createdat\}

```ts
createdAt: Date;
```

Defined in: [rxio/dist/entity/entity.interface.d.ts:112](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio/dist/entity/entity.interface.d.ts#L112)

创建时间

#### Inherited from

[`IEntity`](/api/rxio/interfaces/IEntity.md).[`createdAt`](/api/rxio/interfaces/IEntity.md#createdat)

---

### createdBy? \{#createdby\}

```ts
createdBy?: string | null;
```

Defined in: [rxio/dist/entity/entity.interface.d.ts:120](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio/dist/entity/entity.interface.d.ts#L120)

创建人

#### Inherited from

[`IEntity`](/api/rxio/interfaces/IEntity.md).[`createdBy`](/api/rxio/interfaces/IEntity.md#createdby)

---

### hasChildren? \{#haschildren\}

```ts
hasChildren?: boolean | null;
```

Defined in: [rxio-plugin-tree/src/entity/tree-entity.interface.ts:19](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-plugin-tree/src/entity/tree-entity.interface.ts#L19)

是否有子节点。由 `TreeAdjacencyListEntityBase` 的计算属性自动填充，应用层只读。
未启用 `features.tree.hasChildren` 的实体此字段为 `null`。

---

### id \{#id\}

```ts
id: RxDBEntityId;
```

Defined in: [rxio/dist/entity/entity.interface.d.ts:108](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio/dist/entity/entity.interface.d.ts#L108)

id

#### Inherited from

[`IEntity`](/api/rxio/interfaces/IEntity.md).[`id`](/api/rxio/interfaces/IEntity.md#id)

---

### parentId? \{#parentid\}

```ts
parentId?: RxDBEntityId | null;
```

Defined in: [rxio-plugin-tree/src/entity/tree-entity.interface.ts:14](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-plugin-tree/src/entity/tree-entity.interface.ts#L14)

父节点主键。与 [IEntity.id](#id) 同属 [RxDBEntityId](/api/rxio/type-aliases/RxDBEntityId.md) 域 ——
一棵树的 `parentId` 指向的正是另一个节点的 `id`，两者必须允许同样的类型
（`string | number | bigint`），否则数值主键的树在类型层根本无法表达。

---

### updatedAt \{#updatedat\}

```ts
updatedAt: Date;
```

Defined in: [rxio/dist/entity/entity.interface.d.ts:116](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio/dist/entity/entity.interface.d.ts#L116)

更新时间

#### Inherited from

[`IEntity`](/api/rxio/interfaces/IEntity.md).[`updatedAt`](/api/rxio/interfaces/IEntity.md#updatedat)

---

### updatedBy? \{#updatedby\}

```ts
updatedBy?: string | null;
```

Defined in: [rxio/dist/entity/entity.interface.d.ts:124](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio/dist/entity/entity.interface.d.ts#L124)

更新人

#### Inherited from

[`IEntity`](/api/rxio/interfaces/IEntity.md).[`updatedBy`](/api/rxio/interfaces/IEntity.md#updatedby)
