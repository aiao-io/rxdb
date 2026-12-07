# buildListViewRecords()

```ts
function buildListViewRecords(records, state): EntityTableRecord[];
```

Defined in: [rxio-model/src/entity-list/list-view.ts:97](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/entity-list/list-view.ts#L97)

将未填写的分组字段规范为 null，避免 VTable 丢弃 undefined 分组记录。

## Parameters

| Parameter | Type                                                                     |
| --------- | ------------------------------------------------------------------------ |
| `records` | [`EntityTableRecord`](/api/rxio-model/interfaces/EntityTableRecord.md)[] |
| `state`   | [`ListViewState`](/api/rxio-model/interfaces/ListViewState.md)           |

## Returns

[`EntityTableRecord`](/api/rxio-model/interfaces/EntityTableRecord.md)[]
