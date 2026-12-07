# parseRxDBChangeKey()

```ts
function parseRxDBChangeKey(entityKey): readonly [string, string, RxDBEntityId];
```

Defined in: [rxio/src/sync-contract/VersionManager.utils.ts:17](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/sync-contract/VersionManager.utils.ts#L17)

解析实体键

## Parameters

| Parameter   | Type     | Description  |
| ----------- | -------- | ------------ |
| `entityKey` | `string` | 实体键字符串 |

## Returns

readonly \[`string`, `string`, [`RxDBEntityId`](/api/rxio/type-aliases/RxDBEntityId.md)\]

[namespace, entity, entityId]
