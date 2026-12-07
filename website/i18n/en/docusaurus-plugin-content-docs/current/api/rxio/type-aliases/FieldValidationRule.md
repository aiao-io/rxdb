# FieldValidationRule

```ts
type FieldValidationRule =
  | 'date'
  | 'email'
  | 'enum'
  | 'integer'
  | 'json'
  | 'number'
  | 'numberArray'
  | 'phone'
  | 'range'
  | 'required'
  | 'stringArray'
  | 'type'
  | 'url'
  | 'urlScheme'
  | 'uuid';
```

Defined in: [rxio/src/entity/entity-value.utils.ts:304](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-value.utils.ts#L304)

[validateFieldValue](/api/rxio/functions/validateFieldValue.md) 可能命中的规则标识。

## Remarks

新增成员是破坏性变更：调用方通常对该联合做穷尽分支。共 15 个成员。
