# AiaoRxRestoreOptions

Defined in: [packages/rx/src/backup/backup.interface.ts:149](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L149)

恢复选项。

## Extended by

- [`PGliteRestoreOptions`](/api/rx-adapter-pglite/interfaces/PGliteRestoreOptions.md)
- [`SqliteRestoreOptions`](/api/rx-adapter-sqlite-core/interfaces/SqliteRestoreOptions.md)

## Properties

### signal? \{#signal\}

```ts
readonly signal?: AbortSignal;
```

Defined in: [packages/rx/src/backup/backup.interface.ts:151](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/backup/backup.interface.ts#L151)

在成功提交边界之前取消。
