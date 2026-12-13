# referencedCheckFields()

```ts
function referencedCheckFields(check): readonly string[];
```

Defined in: [packages/rx/src/entity/check-constraint.ts:477](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/check-constraint.ts#L477)

收集规则树引用的全部字段（含 `ref` 目标），按声明序去重。

## Parameters

| Parameter | Type                                                                             |
| --------- | -------------------------------------------------------------------------------- |
| `check`   | [`EntityCheckMetadataOptions`](/api/rx/interfaces/EntityCheckMetadataOptions.md) |

## Returns

readonly `string`[]
