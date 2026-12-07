# flattenFieldTree()

```ts
function flattenFieldTree(nodes, separator?, prefix?): object[];
```

Defined in: [rxio-model/dist/query-builder/utils/field-tree.d.ts:71](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/utils/field-tree.d.ts#L71)

将字段树展平为选项列表

## Parameters

| Parameter    | Type                                                                     | Description              |
| ------------ | ------------------------------------------------------------------------ | ------------------------ |
| `nodes`      | [`FieldTreeNode`](/api/rxio-model-angular/interfaces/FieldTreeNode.md)[] | 字段树节点               |
| `separator?` | `string`                                                                 | 层级分隔符（默认 ' › '） |
| `prefix?`    | `string`                                                                 | 前缀路径（递归用）       |

## Returns

`object`[]

展平的选项列表
