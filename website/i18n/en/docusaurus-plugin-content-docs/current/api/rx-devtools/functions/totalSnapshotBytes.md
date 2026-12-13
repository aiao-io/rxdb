# totalSnapshotBytes()

```ts
function totalSnapshotBytes(records): number;
```

Defined in: [rx-devtools/src/provider/snapshot.ts:177](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-devtools/src/provider/snapshot.ts#L177)

一批规范记录的字节总量。

## Parameters

| Parameter | Type                                                                                           | Description |
| --------- | ---------------------------------------------------------------------------------------------- | ----------- |
| `records` | readonly [`DevToolsSnapshotRecord`](/api/rx-devtools/type-aliases/DevToolsSnapshotRecord.md)[] | 规范记录。  |

## Returns

`number`

逐条 [snapshotRecordBytes](/api/rx-devtools/functions/snapshotRecordBytes.md) 之和。
