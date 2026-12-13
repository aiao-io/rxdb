# entityToFormData()

```ts
function entityToFormData(entity, fields): EntityFormData;
```

Defined in: [packages/rx-model/src/entity-form/form-data.ts:17](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-form/form-data.ts#L17)

将实体对象转换为表单数据

## Parameters

| Parameter | Type                                                               | Description  |
| --------- | ------------------------------------------------------------------ | ------------ |
| `entity`  | `Record`&lt;`string`, `unknown`&gt;                                | 源实体对象   |
| `fields`  | [`FormFieldConfig`](/api/rx-model/interfaces/FormFieldConfig.md)[] | 表单字段配置 |

## Returns

[`EntityFormData`](/api/rx-model/interfaces/EntityFormData.md)

仅包含字段配置中声明字段的表单数据

## Remarks

实体上不存在的字段以 null 填充
