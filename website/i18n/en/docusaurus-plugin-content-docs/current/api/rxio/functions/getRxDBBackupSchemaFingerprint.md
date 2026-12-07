# getRxDBBackupSchemaFingerprint()

```ts
function getRxDBBackupSchemaFingerprint(rxdb): string;
```

Defined in: [rxio/src/backup/backup-target.ts:31](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/backup/backup-target.ts#L31)

实体结构指纹。

## Parameters

| Parameter | Type                                | Description        |
| --------- | ----------------------------------- | ------------------ |
| `rxdb`    | [`RxDB`](/api/rxio/classes/RxDB.md) | 已 `init()` 的实例 |

## Returns

`string`

指纹

## Remarks

取的是 `init()` 之后的实体集合：多对多中间表、仓库生成的实体都在 `SchemaManager.init()` 里补进
`config.entities`，源库连过，目标还没连——两边都以「初始化后」为准才可比。
