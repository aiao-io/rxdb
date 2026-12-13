# parseAiaoRxChangeKey()

```ts
function parseAiaoRxChangeKey(entityKey): readonly [string, string, AiaoRxEntityId];
```

Defined in: [packages/rx/src/sync-contract/VersionManager.utils.ts:17](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/sync-contract/VersionManager.utils.ts#L17)

解析实体键

## Parameters

| Parameter   | Type     | Description  |
| ----------- | -------- | ------------ |
| `entityKey` | `string` | 实体键字符串 |

## Returns

readonly \[`string`, `string`, [`AiaoRxEntityId`](/api/rx/type-aliases/AiaoRxEntityId.md)\]

[namespace, entity, entityId]
