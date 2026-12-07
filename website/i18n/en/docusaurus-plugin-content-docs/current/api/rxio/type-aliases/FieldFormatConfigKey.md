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

Defined in: [rxio/src/entity/metadata-validate.ts:123](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/metadata-validate.ts#L123)

`format` 配置键全集（不含 `kind` 本身）。

## Remarks

注册期校验与字段描述 DTO 解析器共用同一份键名字典：前者判「这个 kind 不该有这个键」，
后者判「这个键不属于协议、直接丢弃」。两边各写一份必然漂移。
