# extractRelationTargetFields()

```ts
function extractRelationTargetFields(metadata, config?): FieldMetadata[];
```

Defined in: [rxio-model/dist/query-builder/utils/metadata-field-extractor.d.ts:122](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/utils/metadata-field-extractor.d.ts#L122)

提取关系目标实体的字段（用于 EXISTS 子查询）

## Parameters

| Parameter  | Type                                                                                 | Description    |
| ---------- | ------------------------------------------------------------------------------------ | -------------- |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)                         | 实体元数据     |
| `config?`  | [`FieldExtractorConfig`](/api/rxio-model-angular/interfaces/FieldExtractorConfig.md) | 字段提取器配置 |

## Returns

[`FieldMetadata`](/api/rxio-model-angular/interfaces/FieldMetadata.md)[]

字段元数据列表（仅一层，不递归）

## Remarks

此函数只提取一层字段，不递归关系。用于 EXISTS/NOT EXISTS 子查询的字段列表。

## Example

```typescript
const fields = extractRelationTargetFields(orderMetadata);
// 返回: [
//   { name: 'id', displayName: 'ID', type: 'string' },
//   { name: 'total', displayName: '总金额', type: 'number' },
//   { name: 'ownerId', displayName: '用户ID', type: 'string' },
//   ...
// ]
```
