# getEntitySync()

```ts
function getEntitySync(EntityType, source): SyncOptions | undefined;
```

Defined in: [rxio/src/entity/primary-adapter.ts:66](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/primary-adapter.ts#L66)

取实体生效的同步配置。

## Parameters

| Parameter    | Type                                                                                                                                           | Description                                                                                                                     |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `EntityType` | [`EntityType`](/api/rxio/type-aliases/EntityType.md)                                                                                           | 实体类                                                                                                                          |
| `source`     | \| [`SyncOptions`](/api/rxio/type-aliases/SyncOptions.md) \| [`EntitySyncResolver`](/api/rxio/interfaces/EntitySyncResolver.md) \| `undefined` | 实例的解析器 `rxdb.entitySync`（含实例覆盖）；传数据库级 `sync` 时 只按「实体元数据优先于数据库级配置」解析，不认识任何实例覆盖 |

## Returns

[`SyncOptions`](/api/rxio/type-aliases/SyncOptions.md) \| `undefined`
