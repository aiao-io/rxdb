# getRxDBChangeEventType()

```ts
function getRxDBChangeEventType(eventType): 'INSERT' | 'DELETE' | 'UPDATE';
```

Defined in: [rx-adapter-sqlite-core/src/sqlite-core.interface.ts:33](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-sqlite-core/src/sqlite-core.interface.ts#L33)

把 SQLite 变更类型映射成 RxDB 变更事件字符串

## Parameters

| Parameter   | Type                                                                               | Description           |
| ----------- | ---------------------------------------------------------------------------------- | --------------------- |
| `eventType` | [`SQLiteChangeType`](/api/rx-adapter-sqlite-core/enumerations/SQLiteChangeType.md) | SQLite 变更类型枚举值 |

## Returns

`"INSERT"` \| `"DELETE"` \| `"UPDATE"`

变更事件字符串
