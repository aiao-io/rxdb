# buildFieldTreeView()

```ts
function buildFieldTreeView(nodes, search): object;
```

Defined in: [packages/rx-model/src/query-builder/utils/field-tree.ts:416](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/query-builder/utils/field-tree.ts#L416)

为字段选择器裁剪树；命中子项时保留并展开祖先路径。

## Parameters

| Parameter | Type                                                           |
| --------- | -------------------------------------------------------------- |
| `nodes`   | [`FieldTreeNode`](/api/rx-model/interfaces/FieldTreeNode.md)[] |
| `search`  | `string`                                                       |

## Returns

`object`

### byId

```ts
byId: Map<string, FieldTreeViewItem>;
```

### expanded

```ts
expanded: string[];
```

### items

```ts
items: FieldTreeViewItem[];
```
