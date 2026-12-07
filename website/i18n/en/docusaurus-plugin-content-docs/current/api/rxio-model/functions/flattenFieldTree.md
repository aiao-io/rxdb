# flattenFieldTree()

```ts
function flattenFieldTree(nodes, separator?, prefix?): object[];
```

Defined in: [rxio-model/src/query-builder/utils/field-tree.ts:263](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/query-builder/utils/field-tree.ts#L263)

将字段树展平为选项列表

## Parameters

| Parameter    | Type                                                             | Default value | Description              |
| ------------ | ---------------------------------------------------------------- | ------------- | ------------------------ |
| `nodes`      | [`FieldTreeNode`](/api/rxio-model/interfaces/FieldTreeNode.md)[] | `undefined`   | 字段树节点               |
| `separator?` | `string`                                                         | `' › '`       | 层级分隔符（默认 ' › '） |
| `prefix?`    | `string`                                                         | `''`          | 前缀路径（递归用）       |

## Returns

`object`[]

展平的选项列表
