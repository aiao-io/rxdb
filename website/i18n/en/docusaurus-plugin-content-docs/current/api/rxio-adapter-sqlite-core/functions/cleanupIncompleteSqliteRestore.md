# cleanupIncompleteSqliteRestore()

```ts
function cleanupIncompleteSqliteRestore(input): Promise<boolean>;
```

Defined in: [rxio-adapter-sqlite-core/src/backup/restore-sqlite-database.ts:781](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/backup/restore-sqlite-database.ts#L781)

清理一次没做完的恢复（页面在恢复中途关闭、或恢复失败后清理本身也失败）。

## Parameters

| Parameter | Type                                                                                   | Description    |
| --------- | -------------------------------------------------------------------------------------- | -------------- |
| `input`   | [`SqliteRestoreInput`](/api/rxio-adapter-sqlite-core/interfaces/SqliteRestoreInput.md) | adapter 上下文 |

## Returns

`Promise`&lt;`boolean`&gt;

确实清理了残留时为 `true`

## Remarks

拿不到独占锁说明目标正被连接或正在恢复，报 `target_busy` 而不是去删别人正在用的库。
没有标记时什么都不做——一个正常的库永远不会被这里删掉。内存目标没有残留可言，恒为 `false`。

## Throws

RxDBBackupError `target_busy` / `unsupported_combination` / `cleanup_pending`
