# KeyValuePropertyMetadata

```ts
type KeyValuePropertyMetadata =
  | Pick<StringProperty, support_keys>
  | Pick<NumberProperty, support_keys>
  | Pick<IntegerProperty, support_keys>
  | Pick<DateProperty, support_keys>
  | Pick<BooleanProperty, support_keys>;
```

Defined in: [packages/rx/src/entity/property-types.interface.ts:459](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/property-types.interface.ts#L459)

keyValue 属性元数据联合类型
keyValue 的嵌套属性不需要 columnName，直接用 name 作为键
