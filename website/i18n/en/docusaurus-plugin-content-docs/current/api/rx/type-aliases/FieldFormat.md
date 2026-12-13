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

Defined in: [packages/rx/src/entity/cascade-options.interface.ts:143](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/cascade-options.interface.ts#L143)

字段业务语义与默认渲染方式的判别联合。

## Remarks

只声明在具体属性接口上；四种关系接口一律不接受 `format`。
