# FieldFormatConfigKey

```ts
type FieldFormatConfigKey =
  | 'colorSpace'
  | 'contentType'
  | 'currency'
  | 'display'
  | 'language'
  | 'max'
  | 'min'
  | 'scale'
  | 'schemes'
  | 'step'
  | 'timezone'
  | 'unit';
```

Defined in: [packages/rx/src/entity/metadata-validate.ts:127](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/metadata-validate.ts#L127)

`format` 配置键全集（不含 `kind` 本身）。

## Remarks

注册期校验与字段描述 DTO 解析器共用同一份键名字典：前者判「这个 kind 不该有这个键」，
后者判「这个键不属于协议、直接丢弃」。两边各写一份必然漂移。
