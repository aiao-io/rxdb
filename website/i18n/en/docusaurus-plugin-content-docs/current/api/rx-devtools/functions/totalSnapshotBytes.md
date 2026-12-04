# totalSnapshotBytes()

```ts
function totalSnapshotBytes(records): number;
```

Defined in: [provider/snapshot.ts:177](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/provider/snapshot.ts#L177)

一批规范记录的字节总量。

## Parameters

| Parameter | Type                                                                                           | Description |
| --------- | ---------------------------------------------------------------------------------------------- | ----------- |
| `records` | readonly [`DevToolsSnapshotRecord`](/api/rx-devtools/type-aliases/DevToolsSnapshotRecord.md)[] | 规范记录。  |

## Returns

`number`

逐条 [snapshotRecordBytes](/api/rx-devtools/functions/snapshotRecordBytes.md) 之和。
