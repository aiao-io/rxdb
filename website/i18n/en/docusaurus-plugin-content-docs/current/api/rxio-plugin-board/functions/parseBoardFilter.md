# parseBoardFilter()

```ts
function parseBoardFilter(query): BoardFilter;
```

Defined in: [rxio-plugin-board/src/filter/board-filter.ts:181](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-board/src/filter/board-filter.ts#L181)

解析筛选查询串。不完整的字段令牌（如 `label:`）不产生条件。

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `query`   | `string` |

## Returns

[`BoardFilter`](/api/rxio-plugin-board/interfaces/BoardFilter.md)
