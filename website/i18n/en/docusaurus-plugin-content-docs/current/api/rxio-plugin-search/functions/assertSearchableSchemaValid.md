# assertSearchableSchemaValid()

```ts
function assertSearchableSchemaValid(metadatas): void;
```

Defined in: [rxio-plugin-search/src/core/schema-validator.ts:79](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/src/core/schema-validator.ts#L79)

汇总式校验：遇到任何非法字段即抛错，否则静默通过。

错误消息列出所有非法条目，避免开发者需多轮修复。

## Parameters

| Parameter   | Type                                                                                            |
| ----------- | ----------------------------------------------------------------------------------------------- |
| `metadatas` | readonly `Readonly`&lt;[`EntityMetadataType`](/api/rxio/interfaces/EntityMetadataType.md)&gt;[] |

## Returns

`void`

## Throws

当存在非法 `searchable` 声明
