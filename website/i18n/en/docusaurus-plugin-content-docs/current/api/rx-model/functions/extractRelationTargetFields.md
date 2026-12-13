# extractRelationTargetFields()

```ts
function extractRelationTargetFields(metadata, config?): FieldMetadata[];
```

Defined in: [packages/rx-model/src/query-builder/utils/metadata-field-extractor.ts:328](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/query-builder/utils/metadata-field-extractor.ts#L328)

提取关系目标实体的字段（用于 EXISTS 子查询）

## Parameters

| Parameter  | Type                                                                       | Description    |
| ---------- | -------------------------------------------------------------------------- | -------------- |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md)                 | 实体元数据     |
| `config?`  | [`FieldExtractorConfig`](/api/rx-model/interfaces/FieldExtractorConfig.md) | 字段提取器配置 |

## Returns

[`FieldMetadata`](/api/rx-model/interfaces/FieldMetadata.md)[]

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
