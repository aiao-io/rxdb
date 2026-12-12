# formatMetadataViolations()

```ts
function formatMetadataViolations(errors): string;
```

Defined in: [rx/src/entity/metadata-validate.ts:998](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx/src/entity/metadata-validate.ts#L998)

把跨实体聚合后的违规渲染成单条异常消息。

## Parameters

| Parameter | Type                                                                                              | Description      |
| --------- | ------------------------------------------------------------------------------------------------- | ---------------- |
| `errors`  | readonly [`EntityMetadataValidationError`](/api/rx/interfaces/EntityMetadataValidationError.md)[] | 已聚合的违规列表 |

## Returns

`string`
