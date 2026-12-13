# suggestBoardFilter()

```ts
function suggestBoardFilter(query, context): BoardFilterSuggestion[];
```

Defined in: [packages/rx-plugin-board/src/filter/board-filter.ts:281](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board/src/filter/board-filter.ts#L281)

输入补全：光标视为在查询末尾。末尾是空白或正在输入字段名时补全字段；
字段名之后补全取值（多值令牌只补最后一段），选中取值后补一个空格。

## Parameters

| Parameter | Type                                                                          |
| --------- | ----------------------------------------------------------------------------- |
| `query`   | `string`                                                                      |
| `context` | [`BoardFilterContext`](/api/rx-plugin-board/interfaces/BoardFilterContext.md) |

## Returns

[`BoardFilterSuggestion`](/api/rx-plugin-board/interfaces/BoardFilterSuggestion.md)[]
