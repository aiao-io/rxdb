# FIELD_FORMAT_CONFIG_KEYS

```ts
const FIELD_FORMAT_CONFIG_KEYS: Record<FieldFormat['kind'], readonly string[]>;
```

Defined in: [rxio/src/entity/metadata-validate.ts:144](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/metadata-validate.ts#L144)

各 kind 允许出现的配置键（不含 `kind` 本身）。

## Remarks

值类型保持 `readonly string[]` 而非字面量元组：调用方需要用任意 `string` 做 `includes`
判存，收窄成字面量只会逼出一堆断言。
