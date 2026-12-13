# hasAiaoRxBackupWebLocks()

```ts
function hasAiaoRxBackupWebLocks(): boolean;
```

Defined in: [packages/rx/src/backup/backup-lock.ts:18](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup-lock.ts#L18)

当前环境是否提供 Web Locks。

## Returns

`boolean`

有 `navigator.locks` 时为 `true`
