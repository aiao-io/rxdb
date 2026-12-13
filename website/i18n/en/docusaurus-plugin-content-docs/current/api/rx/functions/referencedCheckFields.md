# referencedCheckFields()

```ts
function referencedCheckFields(check): readonly string[];
```

Defined in: [rx/src/entity/check-constraint.ts:477](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/entity/check-constraint.ts#L477)

收集规则树引用的全部字段（含 `ref` 目标），按声明序去重。

## Parameters

| Parameter | Type                                                                             |
| --------- | -------------------------------------------------------------------------------- |
| `check`   | [`EntityCheckMetadataOptions`](/api/rx/interfaces/EntityCheckMetadataOptions.md) |

## Returns

readonly `string`[]
