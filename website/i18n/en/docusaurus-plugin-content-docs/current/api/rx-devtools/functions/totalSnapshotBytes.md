# totalSnapshotBytes()

```ts
function totalSnapshotBytes(records): number;
```

Defined in: [packages/rx-devtools/src/provider/snapshot.ts:177](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/provider/snapshot.ts#L177)

一批规范记录的字节总量。

## Parameters

| Parameter | Type                                                                                           | Description |
| --------- | ---------------------------------------------------------------------------------------------- | ----------- |
| `records` | readonly [`DevToolsSnapshotRecord`](/api/rx-devtools/type-aliases/DevToolsSnapshotRecord.md)[] | 规范记录。  |

## Returns

`number`

逐条 [snapshotRecordBytes](/api/rx-devtools/functions/snapshotRecordBytes.md) 之和。
