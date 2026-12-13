# parseRxDBChangeKey()

```ts
function parseRxDBChangeKey(entityKey): readonly [string, string, RxDBEntityId];
```

Defined in: [rx/src/sync-contract/VersionManager.utils.ts:17](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/sync-contract/VersionManager.utils.ts#L17)

解析实体键

## Parameters

| Parameter   | Type     | Description  |
| ----------- | -------- | ------------ |
| `entityKey` | `string` | 实体键字符串 |

## Returns

readonly \[`string`, `string`, [`RxDBEntityId`](/api/rx/type-aliases/RxDBEntityId.md)\]

[namespace, entity, entityId]
