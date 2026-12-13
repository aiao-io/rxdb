# getOptionGroupChildren()

```ts
function getOptionGroupChildren(maxDepth?): string[];
```

Defined in: [packages/rx-model/src/query-builder/utils/field-tree.ts:359](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/query-builder/utils/field-tree.ts#L359)

获取 CascadeSelect 的 optionGroupChildren 配置

## Parameters

| Parameter   | Type     | Default value | Description       |
| ----------- | -------- | ------------- | ----------------- |
| `maxDepth?` | `number` | `10`          | 最大深度，默认 10 |

## Returns

`string`[]

children 属性名数组

## Description

CascadeSelect 需要知道每一层的子节点属性名。
由于我们统一使用 'children'，返回重复的 ['children', 'children', ...]
深度根据最大嵌套层级决定。
