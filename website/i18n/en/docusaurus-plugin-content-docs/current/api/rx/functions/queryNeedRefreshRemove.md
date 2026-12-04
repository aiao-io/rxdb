# queryNeedRefreshRemove()

```ts
function queryNeedRefreshRemove<T>(task, changes, refresh_rules, recalculate_rules): object;
```

Defined in: [rx/src/query/need\_refresh\_remove.ts:24](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/query/need_refresh_remove.ts#L24)

## Type Parameters

| Type Parameter                                                                                 |
| ---------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rx/type-aliases/EntityType.md) |

## Parameters

| Parameter           | Type                                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------------------- |
| `task`              | [`QueryTask`](/api/rx/classes/QueryTask.md)&lt;`T`&gt;                                                  |
| `changes`           | [`RxDBEntityLocalRemovedEventData`](/api/rx/interfaces/RxDBEntityLocalRemovedEventData.md)&lt;`T`&gt;[] |
| `refresh_rules`     | [`RefreshMatchRules`](/api/rx/type-aliases/RefreshMatchRules.md)                                        |
| `recalculate_rules` | [`RefreshMatchRules`](/api/rx/type-aliases/RefreshMatchRules.md)                                        |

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
