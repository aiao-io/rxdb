# getFingerprintByEntities()

```ts
function getFingerprintByEntities<T>(entities): Fingerprint[];
```

Defined in: [packages/rx/src/repository/fingerprint.utils.ts:44](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/repository/fingerprint.utils.ts#L44)

多个实体指纹计算

## Type Parameters

| Type Parameter                                                                                 |
| ---------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rx/type-aliases/EntityType.md) |

## Parameters

| Parameter  | Type                        | Description          |
| ---------- | --------------------------- | -------------------- |
| `entities` | `InstanceType`&lt;`T`&gt;[] | 要计算指纹的实体数组 |

## Returns

[`Fingerprint`](/api/rx/type-aliases/Fingerprint.md)[]

指纹数组
