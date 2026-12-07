# hasRxDBBackupWebLocks()

```ts
function hasRxDBBackupWebLocks(): boolean;
```

Defined in: [rxio/src/backup/backup-lock.ts:18](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/backup/backup-lock.ts#L18)

当前环境是否提供 Web Locks。

## Returns

`boolean`

有 `navigator.locks` 时为 `true`
