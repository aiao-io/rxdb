# hasRxDBBackupWebLocks()

```ts
function hasRxDBBackupWebLocks(): boolean;
```

Defined in: [rxio/src/backup/backup-lock.ts:18](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/backup/backup-lock.ts#L18)

当前环境是否提供 Web Locks。

## Returns

`boolean`

有 `navigator.locks` 时为 `true`
