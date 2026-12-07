# KeyValuePropertyMetadata

```ts
type KeyValuePropertyMetadata =
  | Pick<StringProperty, support_keys>
  | Pick<NumberProperty, support_keys>
  | Pick<IntegerProperty, support_keys>
  | Pick<DateProperty, support_keys>
  | Pick<BooleanProperty, support_keys>;
```

Defined in: [rxio/src/entity/property-types.interface.ts:457](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/property-types.interface.ts#L457)

keyValue 属性元数据联合类型
keyValue 的嵌套属性不需要 columnName，直接用 name 作为键
