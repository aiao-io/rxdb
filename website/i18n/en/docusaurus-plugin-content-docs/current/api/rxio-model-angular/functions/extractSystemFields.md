# extractSystemFields()

```ts
function extractSystemFields(metadata, i18n?): EntityFieldConfig[];
```

Defined in: [rxio-model/dist/entity-field.utils.d.ts:76](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-field.utils.d.ts#L76)

从实体元数据中提取系统字段配置

## Parameters

| Parameter  | Type                                                           | Description |
| ---------- | -------------------------------------------------------------- | ----------- |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)   | 实体元数据  |
| `i18n?`    | [`ModelI18n`](/api/rxio-model-angular/interfaces/ModelI18n.md) | -           |

## Returns

[`EntityFieldConfig`](/api/rxio-model-angular/interfaces/EntityFieldConfig.md)[]

系统字段配置列表

## Remarks

始终包含只读的 id 字段，并按元数据中实际存在的属性补充时间戳与审计字段
