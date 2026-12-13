# createDefaultFormData()

```ts
function createDefaultFormData(fields): EntityFormData;
```

Defined in: [packages/rx-model/src/entity-form/form-data.ts:65](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-form/form-data.ts#L65)

根据字段配置创建默认表单数据

## Parameters

| Parameter | Type                                                               | Description  |
| --------- | ------------------------------------------------------------------ | ------------ |
| `fields`  | [`FormFieldConfig`](/api/rx-model/interfaces/FormFieldConfig.md)[] | 表单字段配置 |

## Returns

[`EntityFormData`](/api/rx-model/interfaces/EntityFormData.md)

默认表单数据

## Remarks

只读字段不参与；布尔字段默认为 false，字符串 / 数字数组默认为空数组，其余字段默认为 null
