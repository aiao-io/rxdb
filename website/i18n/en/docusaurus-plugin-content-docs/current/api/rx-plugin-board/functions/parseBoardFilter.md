# parseBoardFilter()

```ts
function parseBoardFilter(query): BoardFilter;
```

Defined in: [rx-plugin-board/src/filter/board-filter.ts:181](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-board/src/filter/board-filter.ts#L181)

解析筛选查询串。不完整的字段令牌（如 `label:`）不产生条件。

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `query`   | `string` |

## Returns

[`BoardFilter`](/api/rx-plugin-board/interfaces/BoardFilter.md)
