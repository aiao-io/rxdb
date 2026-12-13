# buildListViewRecords()

```ts
function buildListViewRecords(records, state): EntityTableRecord[];
```

Defined in: [packages/rx-model/src/entity-list/list-view.ts:97](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-list/list-view.ts#L97)

将未填写的分组字段规范为 null，避免 VTable 丢弃 undefined 分组记录。

## Parameters

| Parameter | Type                                                                   |
| --------- | ---------------------------------------------------------------------- |
| `records` | [`EntityTableRecord`](/api/rx-model/interfaces/EntityTableRecord.md)[] |
| `state`   | [`ListViewState`](/api/rx-model/interfaces/ListViewState.md)           |

## Returns

[`EntityTableRecord`](/api/rx-model/interfaces/EntityTableRecord.md)[]
