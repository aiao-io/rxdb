# formatMetadataViolations()

```ts
function formatMetadataViolations(errors): string;
```

Defined in: [rxio/src/entity/metadata-validate.ts:958](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/metadata-validate.ts#L958)

把跨实体聚合后的违规渲染成单条异常消息。

## Parameters

| Parameter | Type                                                                                                | Description      |
| --------- | --------------------------------------------------------------------------------------------------- | ---------------- |
| `errors`  | readonly [`EntityMetadataValidationError`](/api/rxio/interfaces/EntityMetadataValidationError.md)[] | 已聚合的违规列表 |

## Returns

`string`
