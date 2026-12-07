# queryNeedRefreshRemove()

```ts
function queryNeedRefreshRemove<T>(task, changes, refresh_rules, recalculate_rules): object;
```

Defined in: [rxio/src/query/need\_refresh\_remove.ts:24](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/query/need_refresh_remove.ts#L24)

## Type Parameters

| Type Parameter                                                                                   |
| ------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

## Parameters

| Parameter           | Type                                                                                                      |
| ------------------- | --------------------------------------------------------------------------------------------------------- |
| `task`              | [`QueryTask`](/api/rxio/classes/QueryTask.md)&lt;`T`&gt;                                                  |
| `changes`           | [`RxDBEntityLocalRemovedEventData`](/api/rxio/interfaces/RxDBEntityLocalRemovedEventData.md)&lt;`T`&gt;[] |
| `refresh_rules`     | [`RefreshMatchRules`](/api/rxio/type-aliases/RefreshMatchRules.md)                                        |
| `recalculate_rules` | [`RefreshMatchRules`](/api/rxio/type-aliases/RefreshMatchRules.md)                                        |

## Returns

### current\_entities

```ts
current_entities: (RxDBEntityLocalRemovedEventData < T) > [];
```

### recalculate

```ts
recalculate: boolean;
```

是否可以 JS 重新计算

### refresh

```ts
refresh: boolean;
```

是否需要 sql 刷新

### relation\_entities

```ts
relation_entities: (RxDBEntityLocalRemovedEventData < T) > [];
```
