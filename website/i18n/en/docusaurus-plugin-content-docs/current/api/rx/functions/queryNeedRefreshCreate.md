# queryNeedRefreshCreate()

```ts
function queryNeedRefreshCreate<T>(task, changes, refresh_rules, recalculate_rules): object;
```

Defined in: [packages/rx/src/query/need\_refresh\_create.ts:24](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/query/need_refresh_create.ts#L24)

## Type Parameters

| Type Parameter                                                                                 | Default type                                       |
| ---------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rx/type-aliases/EntityType.md) | [`EntityType`](/api/rx/type-aliases/EntityType.md) |

## Parameters

| Parameter           | Type                                                                                                        |
| ------------------- | ----------------------------------------------------------------------------------------------------------- |
| `task`              | [`QueryTask`](/api/rx/classes/QueryTask.md)&lt;`T`&gt;                                                      |
| `changes`           | [`AiaoRxEntityLocalCreatedEventData`](/api/rx/interfaces/AiaoRxEntityLocalCreatedEventData.md)&lt;`T`&gt;[] |
| `refresh_rules`     | [`RefreshMatchRules`](/api/rx/type-aliases/RefreshMatchRules.md)                                            |
| `recalculate_rules` | [`RefreshMatchRules`](/api/rx/type-aliases/RefreshMatchRules.md)                                            |

## Returns

### current\_entities

```ts
current_entities: (AiaoRxEntityLocalCreatedEventData < T) > [];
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
relation_entities: (AiaoRxEntityLocalCreatedEventData < T) > [];
```
