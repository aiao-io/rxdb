# SqliteSupportedBackupStorage

```ts
type SqliteSupportedBackupStorage = Exclude<
  SqliteBackupStorage,
  {
    kind: 'unsupported';
  }
>;
```

Defined in: [rxio-adapter-sqlite-core/src/backup/sqlite-backup.interface.ts:47](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/backup/sqlite-backup.interface.ts#L47)

已交付备份与恢复的存储后端。
