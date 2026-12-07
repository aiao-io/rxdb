# matchesBoardFilter()

```ts
function matchesBoardFilter(target, filter, today): boolean;
```

Defined in: [rxio-plugin-board/src/filter/board-filter.ts:239](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/filter/board-filter.ts#L239)

任务是否命中筛选（全部条件 AND）。

## Parameters

| Parameter | Type                                                                          | Description                                             |
| --------- | ----------------------------------------------------------------------------- | ------------------------------------------------------- |
| `target`  | [`BoardFilterTarget`](/api/rxio-plugin-board/interfaces/BoardFilterTarget.md) | -                                                       |
| `filter`  | [`BoardFilter`](/api/rxio-plugin-board/interfaces/BoardFilter.md)             | -                                                       |
| `today`   | `string`                                                                      | 本地今天 `YYYY-MM-DD`（`due:overdue` 等相对条件的基准） |

## Returns

`boolean`
