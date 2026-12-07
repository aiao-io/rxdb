# createSchemaFromEntities()

```ts
function createSchemaFromEntities(metadataMap, options?): Map<string, FieldMetadata[]>;
```

Defined in: [rxio-model/dist/query-builder/utils/schema-factory.d.ts:59](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/utils/schema-factory.d.ts#L59)

从多个 EntityMetadata 批量创建字段元数据

## Parameters

| Parameter     | Type                                                                                                        | Description            |
| ------------- | ----------------------------------------------------------------------------------------------------------- | ---------------------- |
| `metadataMap` | `Map`&lt;`string`, `Readonly`&lt;[`EntityMetadataType`](/api/rxio/interfaces/EntityMetadataType.md)&gt;&gt; | 实体名称到元数据的映射 |
| `options?`    | [`SchemaParserOptions`](/api/rxio-model-angular/interfaces/SchemaParserOptions.md)                          | 解析器选项             |

## Returns

`Map`&lt;`string`, [`FieldMetadata`](/api/rxio-model-angular/interfaces/FieldMetadata.md)[]&gt;

实体名称到字段数组的映射

## Example

```typescript
const entities = new Map([
  ['User', userMetadata],
  ['Post', postMetadata],
  ['Comment', commentMetadata]
]);

const schemas = createSchemaFromEntities(entities, {
  includeForeignKeys: true
});

// 使用结果
const userFields = schemas.get('User');
const postFields = schemas.get('Post');
```
