# assertSortOrderKey()

```ts
function assertSortOrderKey(entity, key): asserts key is string;
```

Defined in: [rxio/src/sortable/sortable.utils.ts:177](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/sortable/sortable.utils.ts#L177)

断言用户写入的排序键合法

## Parameters

| Parameter | Type      | Description      |
| --------- | --------- | ---------------- |
| `entity`  | `string`  | 实体名，用于报错 |
| `key`     | `unknown` | 待校验的键       |

## Returns

`asserts key is string`

## Throws

[SortOrderError](/api/rxio/classes/SortOrderError.md) `reason` 为 `'invalidKey'`：空串、非字符串、格式不合法或不属于默认字母表
