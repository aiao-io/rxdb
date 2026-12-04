# validateForm()

```ts
function validateForm(fields, data, i18n?): FormValidationResult;
```

Defined in: [rx-model/src/entity-form/form-validation.ts:32](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/src/entity-form/form-validation.ts#L32)

校验整份表单数据

## Parameters

| Parameter | Type                                                               | Description  |
| --------- | ------------------------------------------------------------------ | ------------ |
| `fields`  | [`FormFieldConfig`](/api/rx-model/interfaces/FormFieldConfig.md)[] | 表单字段配置 |
| `data`    | [`EntityFormData`](/api/rx-model/interfaces/EntityFormData.md)     | 表单数据     |
| `i18n?`   | [`ModelI18n`](/api/rx-model/interfaces/ModelI18n.md)               | -            |

## Returns

[`FormValidationResult`](/api/rx-model/interfaces/FormValidationResult.md)

校验结果（是否通过及错误列表）

## Remarks

只读与隐藏字段不参与校验
