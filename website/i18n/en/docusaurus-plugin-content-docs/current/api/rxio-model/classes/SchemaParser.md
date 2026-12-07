# SchemaParser

Defined in: [rxio-model/src/query-builder/services/schema-parser.service.ts:102](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/query-builder/services/schema-parser.service.ts#L102)

Schema 解析服务
负责将 RxDB EntityMetadata 转换为 QueryBuilder 可用的字段元数据

## Constructors

### Constructor

```ts
new SchemaParser(options?): SchemaParser;
```

Defined in: [rxio-model/src/query-builder/services/schema-parser.service.ts:110](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/query-builder/services/schema-parser.service.ts#L110)

#### Parameters

| Parameter  | Type                                                                       | Description                              |
| ---------- | -------------------------------------------------------------------------- | ---------------------------------------- |
| `options?` | [`SchemaParserOptions`](/api/rxio-model/interfaces/SchemaParserOptions.md) | 解析器配置（含关系目标字段递归解析缓存） |

#### Returns

`SchemaParser`

## Methods

### parse() \{#parse\}

```ts
parse(metadata): FieldMetadata[];
```

Defined in: [rxio-model/src/query-builder/services/schema-parser.service.ts:134](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/query-builder/services/schema-parser.service.ts#L134)

从 EntityMetadata 解析字段元数据

#### Parameters

| Parameter  | Type                                                         | Description     |
| ---------- | ------------------------------------------------------------ | --------------- |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md) | RxDB 实体元数据 |

#### Returns

[`FieldMetadata`](/api/rxio-model/interfaces/FieldMetadata.md)[]

字段元数据数组

#### Example

```typescript
const parser = new SchemaParser();
const fields = parser.parse(userMetadata);
// [{ name: 'id', displayName: 'ID', type: 'string' }, ...]
```

---

### parseMany() \{#parsemany\}

```ts
parseMany(metadataMap): Map<string, FieldMetadata[]>;
```

Defined in: [rxio-model/src/query-builder/services/schema-parser.service.ts:196](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/query-builder/services/schema-parser.service.ts#L196)

从多个 EntityMetadata 批量解析

#### Parameters

| Parameter     | Type                                                                                                        | Description            |
| ------------- | ----------------------------------------------------------------------------------------------------------- | ---------------------- |
| `metadataMap` | `Map`&lt;`string`, `Readonly`&lt;[`EntityMetadataType`](/api/rxio/interfaces/EntityMetadataType.md)&gt;&gt; | 实体名称到元数据的映射 |

#### Returns

`Map`&lt;`string`, [`FieldMetadata`](/api/rxio-model/interfaces/FieldMetadata.md)[]&gt;

实体名称到字段数组的映射
