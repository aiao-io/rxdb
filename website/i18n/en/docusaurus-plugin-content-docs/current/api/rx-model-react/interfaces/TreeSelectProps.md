# TreeSelectProps

Defined in: [rx-model-react/src/query-builder/tree-select/tree-select.tsx:101](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model-react/src/query-builder/tree-select/tree-select.tsx#L101)

[TreeSelect](/api/rx-model-react/functions/TreeSelect.md) 的 props。

## Properties

### minWidth? \{#minwidth\}

```ts
minWidth?: string;
```

Defined in: [rx-model-react/src/query-builder/tree-select/tree-select.tsx:109](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model-react/src/query-builder/tree-select/tree-select.tsx#L109)

触发器与弹层最小宽度，缺省 `'14rem'`。

---

### nodes \{#nodes\}

```ts
nodes: FieldTreeNode[];
```

Defined in: [rx-model-react/src/query-builder/tree-select/tree-select.tsx:103](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model-react/src/query-builder/tree-select/tree-select.tsx#L103)

树节点。

---

### onSelectChange? \{#onselectchange\}

```ts
onSelectChange?: (value) => void;
```

Defined in: [rx-model-react/src/query-builder/tree-select/tree-select.tsx:111](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model-react/src/query-builder/tree-select/tree-select.tsx#L111)

选中回调。

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `value`   | `string` |

#### Returns

`void`

---

### placeholder? \{#placeholder\}

```ts
placeholder?: string;
```

Defined in: [rx-model-react/src/query-builder/tree-select/tree-select.tsx:107](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model-react/src/query-builder/tree-select/tree-select.tsx#L107)

占位文案，缺省 `'请选择'`。

---

### selected? \{#selected\}

```ts
selected?: string;
```

Defined in: [rx-model-react/src/query-builder/tree-select/tree-select.tsx:105](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model-react/src/query-builder/tree-select/tree-select.tsx#L105)

当前选中值。
