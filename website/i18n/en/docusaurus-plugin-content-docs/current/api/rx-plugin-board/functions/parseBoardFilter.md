# parseBoardFilter()

```ts
function parseBoardFilter(query): BoardFilter;
```

Defined in: [packages/rx-plugin-board/src/filter/board-filter.ts:181](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-board/src/filter/board-filter.ts#L181)

解析筛选查询串。不完整的字段令牌（如 `label:`）不产生条件。

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `query`   | `string` |

## Returns

[`BoardFilter`](/api/rx-plugin-board/interfaces/BoardFilter.md)
