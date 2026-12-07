# createSchemaFromEntity()

```ts
function createSchemaFromEntity(metadata, options?): FieldMetadata[];
```

Defined in: [rxio-model/dist/query-builder/utils/schema-factory.d.ts:34](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/utils/schema-factory.d.ts#L34)

从 EntityMetadata 创建字段元数据

这是一个便捷的工厂函数，封装了 SchemaParser 的创建和解析过程

## Parameters

| Parameter  | Type                                                                               | Description     |
| ---------- | ---------------------------------------------------------------------------------- | --------------- |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)                       | RxDB 实体元数据 |
| `options?` | [`SchemaParserOptions`](/api/rxio-model-angular/interfaces/SchemaParserOptions.md) | 解析器选项      |

## Returns

[`FieldMetadata`](/api/rxio-model-angular/interfaces/FieldMetadata.md)[]

字段元数据数组

## Example

```typescript
// 基础用法
const fields = createSchemaFromEntity(userMetadata);

// 包含外键
const fieldsWithFK = createSchemaFromEntity(userMetadata, {
  includeForeignKeys: true
});

// 包含计算属性
const fieldsWithComputed = createSchemaFromEntity(userMetadata, {
  includeComputedProperties: true
});

// 自定义过滤器
const onlyStringFields = createSchemaFromEntity(userMetadata, {
  fieldFilter: field => field.type === 'string'
});
```
