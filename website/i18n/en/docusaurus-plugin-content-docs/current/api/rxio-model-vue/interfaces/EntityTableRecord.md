# EntityTableRecord

Defined in: [rxio-model/dist/entity-table/interfaces.d.ts:8](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/interfaces.d.ts#L8)

通用实体表记录基础接口

业务层扩展此接口添加领域字段。
`_` 前缀字段为内部元数据，不会被剪贴板/编辑操作处理。

## Indexable

```ts
[key: string]: unknown
```

记录字段值（字段名 → 值）

## Properties

### \_isAddRow? \{#_isaddrow\}

```ts
_isAddRow?: boolean;
```

Defined in: [rxio-model/dist/entity-table/interfaces.d.ts:14](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/interfaces.d.ts#L14)

新增模板行

---

### \_readonly? \{#_readonly\}

```ts
_readonly?: boolean;
```

Defined in: [rxio-model/dist/entity-table/interfaces.d.ts:12](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/interfaces.d.ts#L12)

只读行（不可编辑、不可拖拽、不可删除）

---

### children? \{#children\}

```ts
children?: EntityTableRecord[];
```

Defined in: [rxio-model/dist/entity-table/interfaces.d.ts:16](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/interfaces.d.ts#L16)

树结构子节点

---

### hierarchyState? \{#hierarchystate\}

```ts
hierarchyState?: "expand" | "collapse";
```

Defined in: [rxio-model/dist/entity-table/interfaces.d.ts:18](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/interfaces.d.ts#L18)

VTable 树节点展开状态
