# toggleBoardFilterValue()

```ts
function toggleBoardFilterValue(query, field, value): string;
```

Defined in: [packages/rx-plugin-board/src/filter/board-filter.ts:248](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board/src/filter/board-filter.ts#L248)

点击即筛选：查询里已有该值（非否定令牌）则移除，否则追加 `field:value` 令牌。

## Parameters

| Parameter | Type                                                                        |
| --------- | --------------------------------------------------------------------------- |
| `query`   | `string`                                                                    |
| `field`   | [`BoardFilterField`](/api/rx-plugin-board/type-aliases/BoardFilterField.md) |
| `value`   | `string`                                                                    |

## Returns

`string`

新的查询串（令牌间单空格）
