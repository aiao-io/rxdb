# getRxDBBackupConstraintFingerprint()

```ts
function getRxDBBackupConstraintFingerprint(rxdb): string;
```

Defined in: [rxio/src/backup/backup-target.ts:44](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/backup/backup-target.ts#L44)

实体级存储约束指纹（CHECK / 条件唯一索引 / 区间排他），写进清单的 `constraintFingerprint`。

## Parameters

| Parameter | Type                                | Description        |
| --------- | ----------------------------------- | ------------------ |
| `rxdb`    | [`RxDB`](/api/rxio/classes/RxDB.md) | 已 `init()` 的实例 |

## Returns

`string`

64 位十六进制 SHA-256

## Remarks

与 [getRxDBBackupSchemaFingerprint](/api/rxio/functions/getRxDBBackupSchemaFingerprint.md) 同样取 `init()` 之后的实体集合。备份端写进清单、恢复端算出期望，
两端共用这一份算法；结构指纹看不见只差这些约束的两份配置，靠它在写目标之前拒绝。
