# validateField()

```ts
function validateField(field, value, i18n?): FieldValidationError | null;
```

Defined in: [rxio-model/dist/entity-form/form-validation.d.ts:10](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-form/form-validation.d.ts#L10)

校验单个表单字段值

## Parameters

| Parameter | Type                                                                       | Description    |
| --------- | -------------------------------------------------------------------------- | -------------- |
| `field`   | [`FormFieldConfig`](/api/rxio-model-angular/interfaces/FormFieldConfig.md) | 表单字段配置   |
| `value`   | `unknown`                                                                  | 待校验的字段值 |
| `i18n?`   | [`ModelI18n`](/api/rxio-model-angular/interfaces/ModelI18n.md)             | -              |

## Returns

[`FieldValidationError`](/api/rxio-model-angular/interfaces/FieldValidationError.md) \| `null`

校验错误；校验通过时返回 null
