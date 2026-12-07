# suggestBoardFilter()

```ts
function suggestBoardFilter(query, context): BoardFilterSuggestion[];
```

Defined in: [rxio-plugin-board/src/filter/board-filter.ts:281](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/src/filter/board-filter.ts#L281)

输入补全：光标视为在查询末尾。末尾是空白或正在输入字段名时补全字段；
字段名之后补全取值（多值令牌只补最后一段），选中取值后补一个空格。

## Parameters

| Parameter | Type                                                                            |
| --------- | ------------------------------------------------------------------------------- |
| `query`   | `string`                                                                        |
| `context` | [`BoardFilterContext`](/api/rxio-plugin-board/interfaces/BoardFilterContext.md) |

## Returns

[`BoardFilterSuggestion`](/api/rxio-plugin-board/interfaces/BoardFilterSuggestion.md)[]
