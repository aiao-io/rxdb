# getRxDBBackupAuthDomain()

```ts
function getRxDBBackupAuthDomain(rxdb): string | null;
```

Defined in: [rxio/src/backup/backup-target.ts:14](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/backup/backup-target.ts#L14)

加密认证域：有实体声明加密列时为库名（与 keyring 的 namespace 同源），否则 `null`。

## Parameters

| Parameter | Type                                | Description        |
| --------- | ----------------------------------- | ------------------ |
| `rxdb`    | [`RxDB`](/api/rxio/classes/RxDB.md) | 已 `init()` 的实例 |

## Returns

`string` \| `null`

认证域

## Remarks

备份端写进 manifest、恢复端拿来比较，两端必须是同一个算法，所以放在核心而不是各 adapter 里各写一份。
