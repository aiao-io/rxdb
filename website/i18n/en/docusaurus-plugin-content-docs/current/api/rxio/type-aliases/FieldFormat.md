# FieldFormat

```ts
type FieldFormat =
  | ColorFormat
  | CodeFormat
  | CurrencyFormat
  | DateTimeFormat
  | DurationFormat
  | EmailFormat
  | MultilineTextFormat
  | MultiSelectFormat
  | NumberFormat
  | PercentageFormat
  | PhoneFormat
  | PlainTextFormat
  | RatingFormat
  | RichTextFormat
  | SingleSelectFormat
  | UrlFormat;
```

Defined in: [rxio/src/entity/cascade-options.interface.ts:143](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/cascade-options.interface.ts#L143)

字段业务语义与默认渲染方式的判别联合。

## Remarks

只声明在具体属性接口上；四种关系接口一律不接受 `format`。
