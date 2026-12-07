# buildPushableRepositoryRules()

```ts
function buildPushableRepositoryRules(
  entities,
  syncConfig,
  repoSyncs
): (
  | Rule<RxDBChange, StringKey<RxDBChange>, RuleValueDefault>
  | RuleGroupBase<RxDBChange, StringKey<RxDBChange>, Rule<RxDBChange, StringKey<RxDBChange>, RuleValueDefault>>
)[];
```

Defined in: [rxio/src/sync-contract/pushable-repository-rules.ts:23](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/sync-contract/pushable-repository-rules.ts#L23)

按「当前配置里有推送资格的仓库」构造 OR 组，同步记录只提供水位线。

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

每个可推送仓库一条 AND 规则；没有仓库可推送时返回空数组

## Remarks

仓库集合的唯一真源是 `config.entities × syncType`（口径见 [getSyncCapability](/api/rxio/functions/getSyncCapability.md)），
不是「已经有 RxDBSync 记录的仓库」。记录只回答水位线在哪、开关关没关。
`enabled = false` 一票否决。没有记录 ⇒ 该仓库一次都没推过 ⇒ 不设上界。
