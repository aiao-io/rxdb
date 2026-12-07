# entityToFormData()

```ts
function entityToFormData(entity, fields): EntityFormData;
```

Defined in: [rxio-model/dist/entity-form/form-data.d.ts:9](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-form/form-data.d.ts#L9)

将实体对象转换为表单数据

## Parameters

| Parameter | Type                                                                         | Description  |
| --------- | ---------------------------------------------------------------------------- | ------------ |
| `entity`  | `Record`&lt;`string`, `unknown`&gt;                                          | 源实体对象   |
| `fields`  | [`FormFieldConfig`](/api/rxio-model-angular/interfaces/FormFieldConfig.md)[] | 表单字段配置 |

## Returns

[`EntityFormData`](/api/rxio-model-angular/interfaces/EntityFormData.md)

仅包含字段配置中声明字段的表单数据

## Remarks

实体上不存在的字段以 null 填充
