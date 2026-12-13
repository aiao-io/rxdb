# ~~Function: validateEntityFieldValue()~~

```ts
function validateEntityFieldValue(field, value): FieldValidationError | null;
```

Defined in: [packages/rx/src/entity/entity-value.utils.ts:252](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/entity-value.utils.ts#L252)

按 [EntityFieldConfig](/api/rx/interfaces/EntityFieldConfig.md) 校验字段值。

## Parameters

| Parameter | Type                                                           |
| --------- | -------------------------------------------------------------- |
| `field`   | [`EntityFieldConfig`](/api/rx/interfaces/EntityFieldConfig.md) |
| `value`   | `unknown`                                                      |

## Returns

[`FieldValidationError`](/api/rx/interfaces/FieldValidationError.md) \| `null`

## Deprecated

请改用 [validateFieldValue](/api/rx/functions/validateFieldValue.md)——它吃 [EntityFieldDescriptor](/api/rx/type-aliases/EntityFieldDescriptor.md)，
支持 `format` / `enum` 语义并返回 `rule` 与规范化后的 `value`。本函数的签名、行为与输出已冻结，
与 [EntityFieldConfig](/api/rx/interfaces/EntityFieldConfig.md) 一同保留至下一个主版本。
