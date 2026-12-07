# installFtsForEntity()

```ts
function installFtsForEntity(plan, executor, migrationStore): Promise<InstallFtsResult>;
```

Defined in: [rxio-plugin-search/src/core/fts5-runtime.ts:248](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-search/src/core/fts5-runtime.ts#L248)

执行单个 entity 的 FTS5 安装；幂等。

行为：

- 若已存在同签名 install 记录 → `already_installed`，无副作用
- 若已存在不同签名 install 记录 → 抛 [SearchSchemaMismatchError](/api/rxio-plugin-search/classes/SearchSchemaMismatchError.md)
- 否则按 DDL → triggers → backfill → 两条 migration 记录的顺序执行

调用方负责把多个 entity 的安装包进 `adapter.transaction(...)`，本函数自身
不开事务——部分适配器/dialect 不允许 DDL 出现在事务中。

## Parameters

| Parameter        | Type                                                                                 |
| ---------------- | ------------------------------------------------------------------------------------ |
| `plan`           | [`FtsInstallPlan`](/api/rxio-plugin-search/interfaces/FtsInstallPlan.md)             |
| `executor`       | [`RuntimeSqlExecutor`](/api/rxio-plugin-search/interfaces/RuntimeSqlExecutor.md)     |
| `migrationStore` | [`MigrationRecordStore`](/api/rxio-plugin-search/interfaces/MigrationRecordStore.md) |

## Returns

`Promise`&lt;[`InstallFtsResult`](/api/rxio-plugin-search/interfaces/InstallFtsResult.md)&gt;
