# validateEntityFieldValue()

```ts
function validateEntityFieldValue(field, value, i18n?): FieldValidationError | null;
```

Defined in: [rxio-model/dist/entity-value.utils.d.ts:58](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-value.utils.d.ts#L58)

校验单个字段值是否满足字段配置约束

## Parameters

| Parameter | Type                                                                           | Description    |
| --------- | ------------------------------------------------------------------------------ | -------------- |
| `field`   | [`EntityFieldConfig`](/api/rxio-model-angular/interfaces/EntityFieldConfig.md) | 字段配置       |
| `value`   | `unknown`                                                                      | 待校验的字段值 |
| `i18n?`   | [`ModelI18n`](/api/rxio-model-angular/interfaces/ModelI18n.md)                 | -              |

## Returns

[`FieldValidationError`](/api/rxio-model-angular/interfaces/FieldValidationError.md) \| `null`

校验错误；校验通过时返回 null

## Remarks

校验必填、UUID 格式、数字 / 整数 / bigint / binary、日期、枚举范围、JSON 格式
与 format 语义（url / email / phone / color / range）
