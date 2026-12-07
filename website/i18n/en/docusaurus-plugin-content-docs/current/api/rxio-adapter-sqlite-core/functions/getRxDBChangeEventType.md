# getRxDBChangeEventType()

```ts
function getRxDBChangeEventType(eventType): 'INSERT' | 'DELETE' | 'UPDATE';
```

Defined in: [rxio-adapter-sqlite-core/src/sqlite-core.interface.ts:33](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/sqlite-core.interface.ts#L33)

把 SQLite 变更类型映射成 RxDB 变更事件字符串

## Parameters

| Parameter   | Type                                                                                 | Description           |
| ----------- | ------------------------------------------------------------------------------------ | --------------------- |
| `eventType` | [`SQLiteChangeType`](/api/rxio-adapter-sqlite-core/enumerations/SQLiteChangeType.md) | SQLite 变更类型枚举值 |

## Returns

`"INSERT"` \| `"DELETE"` \| `"UPDATE"`

变更事件字符串
