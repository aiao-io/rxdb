# SqliteSupportedBackupStorage

```ts
type SqliteSupportedBackupStorage = Exclude<
  SqliteBackupStorage,
  {
    kind: 'unsupported';
  }
>;
```

Defined in: [rx-adapter-sqlite-core/src/backup/sqlite-backup.interface.ts:47](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-sqlite-core/src/backup/sqlite-backup.interface.ts#L47)

已交付备份与恢复的存储后端。
