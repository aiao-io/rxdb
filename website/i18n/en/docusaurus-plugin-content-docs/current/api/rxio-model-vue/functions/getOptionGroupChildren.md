# getOptionGroupChildren()

```ts
function getOptionGroupChildren(maxDepth?): string[];
```

Defined in: [rxio-model/dist/query-builder/utils/field-tree.d.ts:117](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/query-builder/utils/field-tree.d.ts#L117)

获取 CascadeSelect 的 optionGroupChildren 配置

## Parameters

| Parameter   | Type     | Description       |
| ----------- | -------- | ----------------- |
| `maxDepth?` | `number` | 最大深度，默认 10 |

## Returns

`string`[]

children 属性名数组

## Description

CascadeSelect 需要知道每一层的子节点属性名。
由于我们统一使用 'children'，返回重复的 ['children', 'children', ...]
深度根据最大嵌套层级决定。
