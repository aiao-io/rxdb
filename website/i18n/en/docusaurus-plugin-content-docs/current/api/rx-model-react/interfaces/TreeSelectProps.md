# TreeSelectProps

Defined in: [packages/rx-model-react/src/query-builder/tree-select/tree-select.tsx:85](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-react/src/query-builder/tree-select/tree-select.tsx#L85)

[TreeSelect](/api/rx-model-react/functions/TreeSelect.md) 的 props。

## Properties

### minWidth? \{#minwidth\}

```ts
minWidth?: string;
```

Defined in: [packages/rx-model-react/src/query-builder/tree-select/tree-select.tsx:93](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-react/src/query-builder/tree-select/tree-select.tsx#L93)

触发器与弹层最小宽度，缺省 `'14rem'`。

---

### nodes \{#nodes\}

```ts
nodes: FieldTreeNode[];
```

Defined in: [packages/rx-model-react/src/query-builder/tree-select/tree-select.tsx:87](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-react/src/query-builder/tree-select/tree-select.tsx#L87)

树节点。

---

### onSelectChange? \{#onselectchange\}

```ts
onSelectChange?: (value) => void;
```

Defined in: [packages/rx-model-react/src/query-builder/tree-select/tree-select.tsx:95](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-react/src/query-builder/tree-select/tree-select.tsx#L95)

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

Defined in: [packages/rx-model-react/src/query-builder/tree-select/tree-select.tsx:91](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-react/src/query-builder/tree-select/tree-select.tsx#L91)

占位文案，缺省 `'请选择'`。

---

### selected? \{#selected\}

```ts
selected?: string;
```

Defined in: [packages/rx-model-react/src/query-builder/tree-select/tree-select.tsx:89](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model-react/src/query-builder/tree-select/tree-select.tsx#L89)

当前选中值。
