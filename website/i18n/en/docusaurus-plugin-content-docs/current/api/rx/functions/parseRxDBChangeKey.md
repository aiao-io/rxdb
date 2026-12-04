# parseRxDBChangeKey()

```ts
function parseRxDBChangeKey(entityKey): readonly [string, string, RxDBEntityId];
```

Defined in: [rx/src/sync-contract/VersionManager.utils.ts:17](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/sync-contract/VersionManager.utils.ts#L17)

解析实体键

## Parameters

| Parameter   | Type     | Description  |
| ----------- | -------- | ------------ |
| `entityKey` | `string` | 实体键字符串 |

## Returns

readonly \[`string`, `string`, [`RxDBEntityId`](/api/rx/type-aliases/RxDBEntityId.md)\]

[namespace, entity, entityId]
