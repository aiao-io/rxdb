# buildOfflineWriteRepositoryRules()

```ts
function buildOfflineWriteRepositoryRules(
  entities,
  syncConfig,
  repoSyncs
): (
  | Rule<RxDBChange, StringKey<RxDBChange>, RuleValueDefault>
  | RuleGroupBase<RxDBChange, StringKey<RxDBChange>, Rule<RxDBChange, StringKey<RxDBChange>, RuleValueDefault>>
)[];
```

Defined in: [rxio/src/sync-contract/pushable-repository-rules.ts:45](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/sync-contract/pushable-repository-rules.ts#L45)

按「离线可写但没有 changelog 端点的仓库」构造 OR 组，形状与
[buildPushableRepositoryRules](/api/rxio/functions/buildPushableRepositoryRules.md) 完全一致。

## Parameters

| Parameter    | Type                                                                                                                            | Description                                                                                 |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `entities`   | readonly [`EntityType`](/api/rxio/type-aliases/EntityType.md)[]                                                                 | `config.entities`，仓库集合真源                                                             |
| `syncConfig` | \| [`SyncOptions`](/api/rxio/type-aliases/SyncOptions.md) \| [`EntitySyncResolver`](/api/rxio/interfaces/EntitySyncResolver.md) | 实例解析器 `rxdb.entitySync`（含实例覆盖）；传 `config.sync` 时只按实体声明 \> 全局回退解析 |
| `repoSyncs`  | [`RxDBSync`](/api/rxio/classes/RxDBSync.md)[]                                                                                   | 当前分支上已存在的同步记录                                                                  |

## Returns

(
\| [`Rule`](/api/rxio/type-aliases/Rule.md)&lt;[`RxDBChange`](/api/rxio/classes/RxDBChange.md), `StringKey`&lt;[`RxDBChange`](/api/rxio/classes/RxDBChange.md)&gt;, `RuleValueDefault`&gt;
\| [`RuleGroupBase`](/api/rxio/interfaces/RuleGroupBase.md)&lt;[`RxDBChange`](/api/rxio/classes/RxDBChange.md), `StringKey`&lt;[`RxDBChange`](/api/rxio/classes/RxDBChange.md)&gt;, [`Rule`](/api/rxio/type-aliases/Rule.md)&lt;[`RxDBChange`](/api/rxio/classes/RxDBChange.md), `StringKey`&lt;[`RxDBChange`](/api/rxio/classes/RxDBChange.md)&gt;, `RuleValueDefault`&gt;&gt;)[]

每个待重放仓库一条 AND 规则；没有这类仓库时返回空数组

## Remarks

判据是 `offlineWrite && !push`（现阶段只有 `querycache`），与
[buildPushableRepositoryRules](/api/rxio/functions/buildPushableRepositoryRules.md) 的 `push` 恰好互补：两组规则永不重叠，
因此把两侧的计数直接相加不会重复计算同一行。
