# buildFieldTree()

```ts
function buildFieldTree(fields, i18n?): FieldTreeNode[];
```

Defined in: [packages/rx-model/src/query-builder/utils/field-tree.ts:83](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/query-builder/utils/field-tree.ts#L83)

将扁平字段列表转换为树结构

## Parameters

| Parameter | Type                                                           | Description          |
| --------- | -------------------------------------------------------------- | -------------------- |
| `fields`  | [`FieldMetadata`](/api/rx-model/interfaces/FieldMetadata.md)[] | 扁平的字段元数据列表 |
| `i18n?`   | [`ModelI18n`](/api/rx-model/interfaces/ModelI18n.md)           | -                    |

## Returns

[`FieldTreeNode`](/api/rx-model/interfaces/FieldTreeNode.md)[]

树形结构的字段节点

## Description

将 `orders.items.productName` 这样的扁平路径转换为嵌套树结构：

```
orders
└── items
    └── productName
```

## Example

```ts
const fields = [
  { name: 'name', displayName: '姓名', type: 'string' },
  { name: 'orders', displayName: '订单', type: 'relation' },
  `{ name: 'orders.amount', displayName: '订单.金额', type: 'number' }`
];
const tree = buildFieldTree(fields);
// tree[0] = `{ label: 'name', displayName: '姓名', ... }`
// tree[1] = `{ label: 'orders', displayName: '订单', children: [...] }`
```
