# ~~Function: validateEntityFieldValue()~~

```ts
function validateEntityFieldValue(field, value): FieldValidationError | null;
```

Defined in: [rxio/src/entity/entity-value.utils.ts:252](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/entity-value.utils.ts#L252)

按 [EntityFieldConfig](/api/rxio/interfaces/EntityFieldConfig.md) 校验字段值。

## Parameters

| Parameter | Type                                                             |
| --------- | ---------------------------------------------------------------- |
| `field`   | [`EntityFieldConfig`](/api/rxio/interfaces/EntityFieldConfig.md) |
| `value`   | `unknown`                                                        |

## Returns

[`FieldValidationError`](/api/rxio/interfaces/FieldValidationError.md) \| `null`

## Deprecated

请改用 [validateFieldValue](/api/rxio/functions/validateFieldValue.md)——它吃 [EntityFieldDescriptor](/api/rxio/type-aliases/EntityFieldDescriptor.md)，
支持 `format` / `enum` 语义并返回 `rule` 与规范化后的 `value`。本函数的签名、行为与输出已冻结，
与 [EntityFieldConfig](/api/rxio/interfaces/EntityFieldConfig.md) 一同保留至下一个主版本。
