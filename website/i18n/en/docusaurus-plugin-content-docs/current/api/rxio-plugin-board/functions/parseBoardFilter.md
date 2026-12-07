# parseBoardFilter()

```ts
function parseBoardFilter(query): BoardFilter;
```

Defined in: [rxio-plugin-board/src/filter/board-filter.ts:181](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/filter/board-filter.ts#L181)

解析筛选查询串。不完整的字段令牌（如 `label:`）不产生条件。

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `query`   | `string` |

## Returns

[`BoardFilter`](/api/rxio-plugin-board/interfaces/BoardFilter.md)
