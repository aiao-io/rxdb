# SQLITE_BACKUP_ENGINE_COMPATIBILITY

```ts
const SQLITE_BACKUP_ENGINE_COMPATIBILITY: 'sqlite-3' = 'sqlite-3';
```

Defined in: [packages/rx-adapter-sqlite-core/src/backup/sqlite-backup.interface.ts:13](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/backup/sqlite-backup.interface.ts#L13)

引擎数据兼容键。

## Remarks

归档是逻辑转储（结构 SQL + 行字面量），不是数据库文件，SQLite 3 的 SQL 方言向后兼容，
所以只按大版本判定；小版本差异里真正会破坏恢复的只有虚表模块，那一项由扩展清单单独比较。
