# validateField()

```ts
function validateField(field, value, i18n?): FieldValidationError | null;
```

Defined in: [packages/rx-model/src/entity-form/form-validation.ts:27](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-form/form-validation.ts#L27)

校验单个表单字段值

## Parameters

| Parameter | Type                                                             | Description    |
| --------- | ---------------------------------------------------------------- | -------------- |
| `field`   | [`FormFieldConfig`](/api/rx-model/interfaces/FormFieldConfig.md) | 表单字段配置   |
| `value`   | `unknown`                                                        | 待校验的字段值 |
| `i18n?`   | [`ModelI18n`](/api/rx-model/interfaces/ModelI18n.md)             | -              |

## Returns

[`FieldValidationError`](/api/rx-model/interfaces/FieldValidationError.md) \| `null`

校验错误；校验通过时返回 null
