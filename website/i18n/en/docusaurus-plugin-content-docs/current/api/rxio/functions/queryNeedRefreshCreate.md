# queryNeedRefreshCreate()

```ts
function queryNeedRefreshCreate<T>(task, changes, refresh_rules, recalculate_rules): object;
```

Defined in: [rxio/src/query/need\_refresh\_create.ts:24](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/query/need_refresh_create.ts#L24)

## Type Parameters

| Type Parameter                                                                                   | Default type                                         |
| ------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) | [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

## Parameters

| Parameter           | Type                                                                                                      |
| ------------------- | --------------------------------------------------------------------------------------------------------- |
| `task`              | [`QueryTask`](/api/rxio/classes/QueryTask.md)&lt;`T`&gt;                                                  |
| `changes`           | [`RxDBEntityLocalCreatedEventData`](/api/rxio/interfaces/RxDBEntityLocalCreatedEventData.md)&lt;`T`&gt;[] |
| `refresh_rules`     | [`RefreshMatchRules`](/api/rxio/type-aliases/RefreshMatchRules.md)                                        |
| `recalculate_rules` | [`RefreshMatchRules`](/api/rxio/type-aliases/RefreshMatchRules.md)                                        |

## Returns

### current\_entities

```ts
current_entities: (RxDBEntityLocalCreatedEventData < T) > [];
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
relation_entities: (RxDBEntityLocalCreatedEventData < T) > [];
```
