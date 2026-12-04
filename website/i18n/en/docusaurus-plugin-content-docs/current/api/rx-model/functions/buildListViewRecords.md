# buildListViewRecords()

```ts
function buildListViewRecords(records, state): EntityTableRecord[];
```

Defined in: [rx-model/src/entity-list/list-view.ts:97](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/src/entity-list/list-view.ts#L97)

将未填写的分组字段规范为 null，避免 VTable 丢弃 undefined 分组记录。

## Parameters

| Parameter | Type                                                                   |
| --------- | ---------------------------------------------------------------------- |
| `records` | [`EntityTableRecord`](/api/rx-model/interfaces/EntityTableRecord.md)[] |
| `state`   | [`ListViewState`](/api/rx-model/interfaces/ListViewState.md)           |

## Returns

[`EntityTableRecord`](/api/rx-model/interfaces/EntityTableRecord.md)[]
