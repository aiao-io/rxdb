# extractEntityFields()

```ts
function extractEntityFields(metadata): EntityFieldConfig[];
```

Defined in: [packages/rx-model/src/entity-field.utils.ts:167](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-field.utils.ts#L167)

从实体元数据中提取全部业务字段配置

## Parameters

| Parameter  | Type                                                       | Description |
| ---------- | ---------------------------------------------------------- | ----------- |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md) | 实体元数据  |

## Returns

[`EntityFieldConfig`](/api/rx-model/interfaces/EntityFieldConfig.md)[]

字段配置列表

## Remarks

跳过系统字段，依次收集普通属性、计算属性与关系字段
