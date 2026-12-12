# hasRxDBBackupWebLocks()

```ts
function hasRxDBBackupWebLocks(): boolean;
```

Defined in: [rx/src/backup/backup-lock.ts:18](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/backup/backup-lock.ts#L18)

当前环境是否提供 Web Locks。

## Returns

`boolean`

有 `navigator.locks` 时为 `true`
