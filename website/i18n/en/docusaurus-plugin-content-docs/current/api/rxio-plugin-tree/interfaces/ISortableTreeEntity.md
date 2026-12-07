# ISortableTreeEntity

Defined in: [rxio-plugin-tree/src/entity/tree-entity.interface.ts:32](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-plugin-tree/src/entity/tree-entity.interface.ts#L32)

支持手动排序的树形实体接口。

在 [ITreeEntity](/api/rxio-plugin-tree/interfaces/ITreeEntity.md) 基础上要求实体声明 `sortOrder` 字段（通常用 fractional indexing
如 `generateKeyBetween` 产生）。拖放、手动排序等场景的算法约束类型。

## Remarks

键类型取自核心排序模块的 [SortOrderKey](/api/rxio/type-aliases/SortOrderKey.md)（唯一来源），树节点的 `sortOrder` 仍可空可缺省；
组合的是键类型而不是非空的 `ISortableEntity`。只是类型：实现它不会让实体获得 `manualOrder` 声明。

## Extends

- [`ITreeEntity`](/api/rxio-plugin-tree/interfaces/ITreeEntity.md)

## Properties

### createdAt \{#createdat\}

```ts
createdAt: Date;
```

Defined in: [rxio/dist/entity/entity.interface.d.ts:112](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio/dist/entity/entity.interface.d.ts#L112)

创建时间

#### Inherited from

[`ITreeEntity`](/api/rxio-plugin-tree/interfaces/ITreeEntity.md).[`createdAt`](/api/rxio-plugin-tree/interfaces/ITreeEntity.md#createdat)

---

### createdBy? \{#createdby\}

```ts
createdBy?: string | null;
```

Defined in: [rxio/dist/entity/entity.interface.d.ts:120](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio/dist/entity/entity.interface.d.ts#L120)

创建人

#### Inherited from

[`ITreeEntity`](/api/rxio-plugin-tree/interfaces/ITreeEntity.md).[`createdBy`](/api/rxio-plugin-tree/interfaces/ITreeEntity.md#createdby)

---

### hasChildren? \{#haschildren\}

```ts
hasChildren?: boolean | null;
```

Defined in: [rxio-plugin-tree/src/entity/tree-entity.interface.ts:19](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-plugin-tree/src/entity/tree-entity.interface.ts#L19)

是否有子节点。由 `TreeAdjacencyListEntityBase` 的计算属性自动填充，应用层只读。
未启用 `features.tree.hasChildren` 的实体此字段为 `null`。

#### Inherited from

[`ITreeEntity`](/api/rxio-plugin-tree/interfaces/ITreeEntity.md).[`hasChildren`](/api/rxio-plugin-tree/interfaces/ITreeEntity.md#haschildren)

---

### id \{#id\}

```ts
id: RxDBEntityId;
```

Defined in: [rxio/dist/entity/entity.interface.d.ts:108](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio/dist/entity/entity.interface.d.ts#L108)

id

#### Inherited from

[`ITreeEntity`](/api/rxio-plugin-tree/interfaces/ITreeEntity.md).[`id`](/api/rxio-plugin-tree/interfaces/ITreeEntity.md#id)

---

### parentId? \{#parentid\}

```ts
parentId?: RxDBEntityId | null;
```

Defined in: [rxio-plugin-tree/src/entity/tree-entity.interface.ts:14](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-plugin-tree/src/entity/tree-entity.interface.ts#L14)

父节点主键。与 [IEntity.id](/api/rxio-plugin-tree/interfaces/ITreeEntity.md#id) 同属 [RxDBEntityId](/api/rxio/type-aliases/RxDBEntityId.md) 域 ——
一棵树的 `parentId` 指向的正是另一个节点的 `id`，两者必须允许同样的类型
（`string | number | bigint`），否则数值主键的树在类型层根本无法表达。

#### Inherited from

[`ITreeEntity`](/api/rxio-plugin-tree/interfaces/ITreeEntity.md).[`parentId`](/api/rxio-plugin-tree/interfaces/ITreeEntity.md#parentid)

---

### sortOrder? \{#sortorder\}

```ts
sortOrder?: string | null;
```

Defined in: [rxio-plugin-tree/src/entity/tree-entity.interface.ts:33](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-plugin-tree/src/entity/tree-entity.interface.ts#L33)

---

### updatedAt \{#updatedat\}

```ts
updatedAt: Date;
```

Defined in: [rxio/dist/entity/entity.interface.d.ts:116](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio/dist/entity/entity.interface.d.ts#L116)

更新时间

#### Inherited from

[`ITreeEntity`](/api/rxio-plugin-tree/interfaces/ITreeEntity.md).[`updatedAt`](/api/rxio-plugin-tree/interfaces/ITreeEntity.md#updatedat)

---

### updatedBy? \{#updatedby\}

```ts
updatedBy?: string | null;
```

Defined in: [rxio/dist/entity/entity.interface.d.ts:124](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio/dist/entity/entity.interface.d.ts#L124)

更新人

#### Inherited from

[`ITreeEntity`](/api/rxio-plugin-tree/interfaces/ITreeEntity.md).[`updatedBy`](/api/rxio-plugin-tree/interfaces/ITreeEntity.md#updatedby)
