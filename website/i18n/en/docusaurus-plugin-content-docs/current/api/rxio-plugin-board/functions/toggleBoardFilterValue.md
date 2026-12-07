# toggleBoardFilterValue()

```ts
function toggleBoardFilterValue(query, field, value): string;
```

Defined in: [rxio-plugin-board/src/filter/board-filter.ts:248](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/filter/board-filter.ts#L248)

点击即筛选：查询里已有该值（非否定令牌）则移除，否则追加 `field:value` 令牌。

## Parameters

| Parameter | Type                                                                          |
| --------- | ----------------------------------------------------------------------------- |
| `query`   | `string`                                                                      |
| `field`   | [`BoardFilterField`](/api/rxio-plugin-board/type-aliases/BoardFilterField.md) |
| `value`   | `string`                                                                      |

## Returns

`string`

新的查询串（令牌间单空格）
