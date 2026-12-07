# validateField()

```ts
function validateField(field, value, i18n?): FieldValidationError | null;
```

Defined in: [rxio-model/src/entity-form/form-validation.ts:21](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/entity-form/form-validation.ts#L21)

校验单个表单字段值

## Parameters

| Parameter | Type                                                               | Description    |
| --------- | ------------------------------------------------------------------ | -------------- |
| `field`   | [`FormFieldConfig`](/api/rxio-model/interfaces/FormFieldConfig.md) | 表单字段配置   |
| `value`   | `unknown`                                                          | 待校验的字段值 |
| `i18n?`   | [`ModelI18n`](/api/rxio-model/interfaces/ModelI18n.md)             | -              |

## Returns

[`FieldValidationError`](/api/rxio-model/interfaces/FieldValidationError.md) \| `null`

校验错误；校验通过时返回 null
