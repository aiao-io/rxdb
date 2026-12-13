# formatMetadataViolations()

```ts
function formatMetadataViolations(errors): string;
```

Defined in: [packages/rx/src/entity/metadata-validate.ts:1044](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/metadata-validate.ts#L1044)

把跨实体聚合后的违规渲染成单条异常消息。

## Parameters

| Parameter | Type                                                                                              | Description      |
| --------- | ------------------------------------------------------------------------------------------------- | ---------------- |
| `errors`  | readonly [`EntityMetadataValidationError`](/api/rx/interfaces/EntityMetadataValidationError.md)[] | 已聚合的违规列表 |

## Returns

`string`
