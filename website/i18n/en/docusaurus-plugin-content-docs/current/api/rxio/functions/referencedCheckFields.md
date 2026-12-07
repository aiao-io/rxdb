# referencedCheckFields()

```ts
function referencedCheckFields(check): readonly string[];
```

Defined in: [rxio/src/entity/check-constraint.ts:477](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/check-constraint.ts#L477)

收集规则树引用的全部字段（含 `ref` 目标），按声明序去重。

## Parameters

| Parameter | Type                                                                               |
| --------- | ---------------------------------------------------------------------------------- |
| `check`   | [`EntityCheckMetadataOptions`](/api/rxio/interfaces/EntityCheckMetadataOptions.md) |

## Returns

readonly `string`[]
