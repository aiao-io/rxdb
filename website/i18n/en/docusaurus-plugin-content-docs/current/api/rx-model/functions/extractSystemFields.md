# extractSystemFields()

```ts
function extractSystemFields(metadata, i18n?): EntityFieldConfig[];
```

Defined in: [packages/rx-model/src/entity-field.utils.ts:204](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-field.utils.ts#L204)

从实体元数据中提取系统字段配置

## Parameters

| Parameter  | Type                                                       | Description |
| ---------- | ---------------------------------------------------------- | ----------- |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md) | 实体元数据  |
| `i18n?`    | [`ModelI18n`](/api/rx-model/interfaces/ModelI18n.md)       | -           |

## Returns

[`EntityFieldConfig`](/api/rx-model/interfaces/EntityFieldConfig.md)[]

系统字段配置列表

## Remarks

始终包含只读的 id 字段，并按元数据中实际存在的属性补充时间戳与审计字段
