# restorePGliteDatabase()

```ts
function restorePGliteDatabase(source, target, options?): Promise<PGliteRestoreResult>;
```

Defined in: [rxio-adapter-pglite/src/backup/restore-pglite-database.ts:413](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/backup/restore-pglite-database.ts#L413)

把 [RxDBAdapterPGlite.backup](/api/rxio-adapter-pglite/classes/RxDBAdapterPGlite.md#backup) 产出的归档恢复成一个新的 PGlite 数据库。

## Parameters

| Parameter  | Type                                                                                  | Description                         |
| ---------- | ------------------------------------------------------------------------------------- | ----------------------------------- |
| `source`   | `ReadableStream`&lt;`Uint8Array`&lt;`ArrayBufferLike`&gt;&gt;                         | 归档字节流                          |
| `target`   | [`PGliteRestoreTarget`](/api/rxio-adapter-pglite/interfaces/PGliteRestoreTarget.md)   | 尚未连接的目标实例与其 adapter 选项 |
| `options?` | [`PGliteRestoreOptions`](/api/rxio-adapter-pglite/interfaces/PGliteRestoreOptions.md) | 取消信号与阶段回调                  |

## Returns

`Promise`&lt;[`PGliteRestoreResult`](/api/rxio-adapter-pglite/interfaces/PGliteRestoreResult.md)&gt;

结束标记、manifest，以及内存目标的数据库句柄

## Remarks

只写入**空**目标，不做合并或覆盖。兼容性（引擎大版本、扩展、系统表 / 变更编码版本、实体结构指纹、
加密认证域）在写入第一个字节之前判定；归档摘要要读到结尾才知道，所以数据先写进暂存区，
通过摘要与内容核对之后才提交：

- IndexedDB 目标：独占 Web Lock 挡住并发连接与并发恢复，持久标记挡住「恢复中途页面被关」后的
  下一次连接（报 `restore_incomplete`，需 [cleanupIncompletePGliteRestore](/api/rxio-adapter-pglite/functions/cleanupIncompletePGliteRestore.md)）。数据在
  验证通过后一次性刷入 IndexedDB，任何失败都删除目标与标记，目标回到从未恢复过的状态。
- 内存目标：没有可以「之后再打开」的位置，恢复出的实例经 [PGliteRestoreResult.database](/api/rxio-adapter-pglite/interfaces/PGliteRestoreResult.md#database)
  交给目标 adapter 领取。

目标 RxDB 实例会被 `init()`（计算实体集合），但不会被连接。输入流在失败时被取消，成功时只释放读锁。

## Throws

RxDBBackupError 见 RxDBBackupErrorCode；`cleanup_pending` 表示失败后连清理也没做完

## Example

```typescript
const target = { rxdb, options: { store: 'idb' } };
await restorePGliteDatabase(file.stream(), target);
rxdb.adapter('pglite', db => new RxDBAdapterPGlite(db, target.options));
await rxdb.connect('pglite');
```
