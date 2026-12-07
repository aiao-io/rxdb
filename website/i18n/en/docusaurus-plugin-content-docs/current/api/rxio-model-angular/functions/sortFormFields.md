# sortFormFields()

```ts
function sortFormFields(fields): FormFieldConfig[];
```

Defined in: [rxio-model/dist/entity-form/form-fields.d.ts:18](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-form/form-fields.d.ts#L18)

按字段的 order 升序排序

## Parameters

| Parameter | Type                                                                         | Description  |
| --------- | ---------------------------------------------------------------------------- | ------------ |
| `fields`  | [`FormFieldConfig`](/api/rxio-model-angular/interfaces/FormFieldConfig.md)[] | 表单字段配置 |

## Returns

[`FormFieldConfig`](/api/rxio-model-angular/interfaces/FormFieldConfig.md)[]

排序后的字段列表

## Remarks

未设置 order 的字段按 0 处理，返回新数组而不修改原数组
