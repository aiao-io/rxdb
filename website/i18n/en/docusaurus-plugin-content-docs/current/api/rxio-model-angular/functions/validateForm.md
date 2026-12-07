# validateForm()

```ts
function validateForm(fields, data, i18n?): FormValidationResult;
```

Defined in: [rxio-model/dist/entity-form/form-validation.d.ts:18](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-form/form-validation.d.ts#L18)

校验整份表单数据

## Parameters

| Parameter | Type                                                                         | Description  |
| --------- | ---------------------------------------------------------------------------- | ------------ |
| `fields`  | [`FormFieldConfig`](/api/rxio-model-angular/interfaces/FormFieldConfig.md)[] | 表单字段配置 |
| `data`    | [`EntityFormData`](/api/rxio-model-angular/interfaces/EntityFormData.md)     | 表单数据     |
| `i18n?`   | [`ModelI18n`](/api/rxio-model-angular/interfaces/ModelI18n.md)               | -            |

## Returns

[`FormValidationResult`](/api/rxio-model-angular/interfaces/FormValidationResult.md)

校验结果（是否通过及错误列表）

## Remarks

只读与隐藏字段不参与校验
