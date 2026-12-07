# totalSnapshotBytes()

```ts
function totalSnapshotBytes(records): number;
```

Defined in: [provider/snapshot.ts:177](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/provider/snapshot.ts#L177)

一批规范记录的字节总量。

## Parameters

| Parameter | Type                                                                                             | Description |
| --------- | ------------------------------------------------------------------------------------------------ | ----------- |
| `records` | readonly [`DevToolsSnapshotRecord`](/api/rxio-devtools/type-aliases/DevToolsSnapshotRecord.md)[] | 规范记录。  |

## Returns

`number`

逐条 [snapshotRecordBytes](/api/rxio-devtools/functions/snapshotRecordBytes.md) 之和。
