# PGliteRestoreStage

```ts
type PGliteRestoreStage = 'marker-written' | 'files-written' | 'verified' | 'persisted';
```

Defined in: [rx-adapter-pglite/src/backup/restore-pglite-database.ts:63](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-adapter-pglite/src/backup/restore-pglite-database.ts#L63)

恢复进行到的阶段，按顺序各触发一次。

- `marker-written`：「恢复进行中」标记已持久化，下面开始写目标
- `files-written`：归档已完整写入并通过摘要校验，PostgreSQL 已在其上启动
- `verified`：引擎与系统表水位已与 manifest 核对一致
- `persisted`：数据已刷入持久化存储，只剩删除标记

内存目标没有标记也没有持久化，只触发 `files-written` 与 `verified`。
