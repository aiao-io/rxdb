# toggleBoardFilterValue()

```ts
function toggleBoardFilterValue(query, field, value): string;
```

Defined in: [rxio-plugin-board/src/filter/board-filter.ts:248](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/src/filter/board-filter.ts#L248)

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
