# totalSnapshotBytes()

```ts
function totalSnapshotBytes(records): number;
```

Defined in: [rx-devtools/src/provider/snapshot.ts:177](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/provider/snapshot.ts#L177)

一批规范记录的字节总量。

## Parameters

| Parameter | Type                                                                                           | Description |
| --------- | ---------------------------------------------------------------------------------------------- | ----------- |
| `records` | readonly [`DevToolsSnapshotRecord`](/api/rx-devtools/type-aliases/DevToolsSnapshotRecord.md)[] | 规范记录。  |

## Returns

`number`

逐条 [snapshotRecordBytes](/api/rx-devtools/functions/snapshotRecordBytes.md) 之和。
