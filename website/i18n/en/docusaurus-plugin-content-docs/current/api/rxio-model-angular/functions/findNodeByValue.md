# findNodeByValue()

```ts
function findNodeByValue(nodes, value): FieldTreeNode | undefined;
```

Defined in: [rxio-model/dist/query-builder/utils/field-tree.d.ts:88](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/utils/field-tree.d.ts#L88)

在树中查找节点

## Parameters

| Parameter | Type                                                                     | Description            |
| --------- | ------------------------------------------------------------------------ | ---------------------- |
| `nodes`   | [`FieldTreeNode`](/api/rxio-model-angular/interfaces/FieldTreeNode.md)[] | 树节点列表             |
| `value`   | `string`                                                                 | 要查找的值（完整路径） |

## Returns

[`FieldTreeNode`](/api/rxio-model-angular/interfaces/FieldTreeNode.md) \| `undefined`

找到的节点或 undefined

## Example

```ts
const node = findNodeByValue(tree, 'orders.items.productName');
console.log(node?.displayName); // '商品名称'
```
