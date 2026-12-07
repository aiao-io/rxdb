# refreshFormValidationResult()

```ts
function refreshFormValidationResult(result, fields, i18n?): FormValidationResult;
```

Defined in: [rxio-model/dist/entity-form/form-validation.d.ts:26](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-form/form-validation.d.ts#L26)

按当前字段标签和语言重放已显示的校验错误，保留解析失败时的原输入。

## Parameters

| Parameter | Type                                                                                 | Description                |
| --------- | ------------------------------------------------------------------------------------ | -------------------------- |
| `result`  | [`FormValidationResult`](/api/rxio-model-angular/interfaces/FormValidationResult.md) | 最近一次已显示的校验结果。 |
| `fields`  | [`FormFieldConfig`](/api/rxio-model-angular/interfaces/FormFieldConfig.md)[]         | 当前显示字段。             |
| `i18n?`   | [`ModelI18n`](/api/rxio-model-angular/interfaces/ModelI18n.md)                       | 当前组件运行时。           |

## Returns

[`FormValidationResult`](/api/rxio-model-angular/interfaces/FormValidationResult.md)

文案已刷新的结果；未知的外部错误保持原文。
