# EntityFormValidationEvent

```ts
type EntityFormValidationEvent = object;
```

Defined in: [rxio-model/dist/entity-form/headless.d.ts:58](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-form/headless.d.ts#L58)

校验完成（包括校验通过）的事件。

## Remarks

应用语言或目录变化后，已有校验错误会按新语言重建并以本事件发布，数据与输入不变。

## Properties

| Property                              | Modifier   | Type                                                                                 | Defined in                                            |
| ------------------------------------- | ---------- | ------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| <a id="property-result"></a> `result` | `readonly` | [`FormValidationResult`](/api/rxio-model-angular/interfaces/FormValidationResult.md) | packages/rxio-model/dist/entity-form/headless.d.ts:60 |
| <a id="property-type"></a> `type`     | `readonly` | `"validationChanged"`                                                                | packages/rxio-model/dist/entity-form/headless.d.ts:59 |
