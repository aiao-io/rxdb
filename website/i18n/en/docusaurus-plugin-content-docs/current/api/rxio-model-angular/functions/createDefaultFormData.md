# createDefaultFormData()

```ts
function createDefaultFormData(fields): EntityFormData;
```

Defined in: [rxio-model/dist/entity-form/form-data.d.ts:26](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-form/form-data.d.ts#L26)

根据字段配置创建默认表单数据

## Parameters

| Parameter | Type                                                                         | Description  |
| --------- | ---------------------------------------------------------------------------- | ------------ |
| `fields`  | [`FormFieldConfig`](/api/rxio-model-angular/interfaces/FormFieldConfig.md)[] | 表单字段配置 |

## Returns

[`EntityFormData`](/api/rxio-model-angular/interfaces/EntityFormData.md)

默认表单数据

## Remarks

只读字段不参与；布尔字段默认为 false，字符串 / 数字数组默认为空数组，其余字段默认为 null
