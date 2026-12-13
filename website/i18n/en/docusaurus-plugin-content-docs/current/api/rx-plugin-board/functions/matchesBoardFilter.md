# matchesBoardFilter()

```ts
function matchesBoardFilter(target, filter, today): boolean;
```

Defined in: [rx-plugin-board/src/filter/board-filter.ts:239](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-board/src/filter/board-filter.ts#L239)

任务是否命中筛选（全部条件 AND）。

## Parameters

| Parameter | Type                                                                        | Description                                             |
| --------- | --------------------------------------------------------------------------- | ------------------------------------------------------- |
| `target`  | [`BoardFilterTarget`](/api/rx-plugin-board/interfaces/BoardFilterTarget.md) | -                                                       |
| `filter`  | [`BoardFilter`](/api/rx-plugin-board/interfaces/BoardFilter.md)             | -                                                       |
| `today`   | `string`                                                                    | 本地今天 `YYYY-MM-DD`（`due:overdue` 等相对条件的基准） |

## Returns

`boolean`
