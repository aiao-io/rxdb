# formatMetadataViolations()

```ts
function formatMetadataViolations(errors): string;
```

Defined in: [rx/src/entity/metadata-validate.ts:958](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/entity/metadata-validate.ts#L958)

把跨实体聚合后的违规渲染成单条异常消息。

## Parameters

| Parameter | Type                                                                                              | Description      |
| --------- | ------------------------------------------------------------------------------------------------- | ---------------- |
| `errors`  | readonly [`EntityMetadataValidationError`](/api/rx/interfaces/EntityMetadataValidationError.md)[] | 已聚合的违规列表 |

## Returns

`string`
