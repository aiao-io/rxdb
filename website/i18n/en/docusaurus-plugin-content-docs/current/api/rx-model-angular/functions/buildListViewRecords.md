# buildListViewRecords()

```ts
function buildListViewRecords(records, state): EntityTableRecord[];
```

Defined in: [rx-model/dist/entity-list/list-view.d.ts:35](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-list/list-view.d.ts#L35)

将未填写的分组字段规范为 null，避免 VTable 丢弃 undefined 分组记录。

## Parameters

| Parameter | Type                                                                           |
| --------- | ------------------------------------------------------------------------------ |
| `records` | [`EntityTableRecord`](/api/rx-model-angular/interfaces/EntityTableRecord.md)[] |
| `state`   | [`ListViewState`](/api/rx-model-angular/interfaces/ListViewState.md)           |

## Returns

[`EntityTableRecord`](/api/rx-model-angular/interfaces/EntityTableRecord.md)[]
