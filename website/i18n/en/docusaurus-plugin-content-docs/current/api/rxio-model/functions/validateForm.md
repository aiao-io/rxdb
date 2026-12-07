# validateForm()

```ts
function validateForm(fields, data, i18n?): FormValidationResult;
```

Defined in: [rxio-model/src/entity-form/form-validation.ts:32](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/entity-form/form-validation.ts#L32)

校验整份表单数据

## Parameters

| Parameter | Type                                                                 | Description  |
| --------- | -------------------------------------------------------------------- | ------------ |
| `fields`  | [`FormFieldConfig`](/api/rxio-model/interfaces/FormFieldConfig.md)[] | 表单字段配置 |
| `data`    | [`EntityFormData`](/api/rxio-model/interfaces/EntityFormData.md)     | 表单数据     |
| `i18n?`   | [`ModelI18n`](/api/rxio-model/interfaces/ModelI18n.md)               | -            |

## Returns

[`FormValidationResult`](/api/rxio-model/interfaces/FormValidationResult.md)

校验结果（是否通过及错误列表）

## Remarks

只读与隐藏字段不参与校验
