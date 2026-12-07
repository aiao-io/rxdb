# SchemaParserOptions

Defined in: [rxio-model/dist/query-builder/services/schema-parser.service.d.ts:6](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/schema-parser.service.d.ts#L6)

解析器配置选项

## Properties

### displayNameGenerator? \{#displaynamegenerator\}

```ts
displayNameGenerator?: (fieldName, metadata?) => string;
```

Defined in: [rxio-model/dist/query-builder/services/schema-parser.service.d.ts:34](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/schema-parser.service.d.ts#L34)

自定义显示名称生成器

#### Parameters

| Parameter               | Type                            |
| ----------------------- | ------------------------------- |
| `fieldName`             | `string`                        |
| `metadata?`             | \{ `displayName?`: `string`; \} |
| `metadata.displayName?` | `string`                        |

#### Returns

`string`

---

### entityMetadataMap? \{#entitymetadatamap\}

```ts
entityMetadataMap?: Map<string, Readonly<EntityMetadataType>>;
```

Defined in: [rxio-model/dist/query-builder/services/schema-parser.service.d.ts:26](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/schema-parser.service.d.ts#L26)

实体元数据映射（用于解析关系字段的目标实体字段）
键为实体名称，值为实体元数据

---

### fieldFilter? \{#fieldfilter\}

```ts
fieldFilter?: (field) => boolean;
```

Defined in: [rxio-model/dist/query-builder/services/schema-parser.service.d.ts:30](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/schema-parser.service.d.ts#L30)

自定义字段过滤器

#### Parameters

| Parameter | Type                                                                   |
| --------- | ---------------------------------------------------------------------- |
| `field`   | [`FieldMetadata`](/api/rxio-model-angular/interfaces/FieldMetadata.md) |

#### Returns

`boolean`

---

### includeComputedProperties? \{#includecomputedproperties\}

```ts
includeComputedProperties?: boolean;
```

Defined in: [rxio-model/dist/query-builder/services/schema-parser.service.d.ts:16](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/schema-parser.service.d.ts#L16)

是否包含计算属性

#### Default

```ts
false;
```

---

### includeForeignKeys? \{#includeforeignkeys\}

```ts
includeForeignKeys?: boolean;
```

Defined in: [rxio-model/dist/query-builder/services/schema-parser.service.d.ts:11](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/schema-parser.service.d.ts#L11)

是否包含外键字段

#### Default

```ts
false;
```

---

### includeRelations? \{#includerelations\}

```ts
includeRelations?: boolean;
```

Defined in: [rxio-model/dist/query-builder/services/schema-parser.service.d.ts:21](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/query-builder/services/schema-parser.service.d.ts#L21)

是否包含关系字段（用于 EXISTS 操作符）

#### Default

```ts
false;
```
