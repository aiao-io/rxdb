# SqliteSupportedBackupStorage

```ts
type SqliteSupportedBackupStorage = Exclude<
  SqliteBackupStorage,
  {
    kind: 'unsupported';
  }
>;
```

Defined in: [rx-adapter-sqlite-core/src/backup/sqlite-backup.interface.ts:47](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-sqlite-core/src/backup/sqlite-backup.interface.ts#L47)

已交付备份与恢复的存储后端。
