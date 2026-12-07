# isEntitySyncResolver()

```ts
function isEntitySyncResolver(source): source is EntitySyncResolver;
```

Defined in: [rxio/src/sync-contract/entity-sync-resolver.ts:130](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sync-contract/entity-sync-resolver.ts#L130)

判定入参是不是解析器（而不是一份数据库级 `SyncOptions`）。

## Parameters

| Parameter | Type                                                                                                                                           | Description          |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| `source`  | \| [`SyncOptions`](/api/rxio/type-aliases/SyncOptions.md) \| [`EntitySyncResolver`](/api/rxio/interfaces/EntitySyncResolver.md) \| `undefined` | 解析器或数据库级配置 |

## Returns

`source is EntitySyncResolver`
