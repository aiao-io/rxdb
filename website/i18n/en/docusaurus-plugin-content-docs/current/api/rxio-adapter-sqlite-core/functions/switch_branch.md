# switch_branch()

```ts
function switch_branch(adapter, options): Promise<void>;
```

Defined in: [rxio-adapter-sqlite-core/src/version/switch\_branch.ts:254](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/version/switch_branch.ts#L254)

切换当前活跃分支并应用所需的数据迁移。

整个流程在单事务内完成：解析目标分支 → 目标分支没被可写检出位持有 →
[SwitchBranchOptions.prepare](/api/rxio/interfaces/SwitchBranchOptions.md#prepare) 前置校验 → 移除触发器 → 数据迁移 → 更新 RxDBChange 序列 →
重建触发器 + 更新 activated 标志，保证原子性；事件在提交成功后派发。

省略 `branchId`（留在当前分支，只套用 actions）时不查持有、不写分支表，只按当前分支重挂触发器。

## Parameters

| Parameter | Type                                                                                      | Description                                                                  |
| --------- | ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `adapter` | [`RxDBAdapterSqliteBase`](/api/rxio-adapter-sqlite-core/classes/RxDBAdapterSqliteBase.md) | SQLite 适配器                                                                |
| `options` | [`SwitchBranchOptions`](/api/rxio/interfaces/SwitchBranchOptions.md)                      | 包含可选的目标 branchId（省略即「留在当前激活分支」）与 SwitchVersionActions |

## Returns

`Promise`&lt;`void`&gt;

## Throws

WorktreeBranchHeldError 目标分支在可写检出位手里时；原样抛出，一行都没动

## Throws

任意事务内 SQL 错误（触发回滚）
