# getFingerprintByEntity()

```ts
function getFingerprintByEntity<T>(entity): Fingerprint[];
```

Defined in: [rxio/src/repository/fingerprint.utils.ts:30](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/repository/fingerprint.utils.ts#L30)

单个实体指纹计算

## Type Parameters

| Type Parameter                                                                                   |
| ------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

## Parameters

| Parameter | Type                                               | Description      |
| --------- | -------------------------------------------------- | ---------------- |
| `entity`  | `InstanceType`&lt;`T`&gt; \| `null` \| `undefined` | 要计算指纹的实体 |

## Returns

[`Fingerprint`](/api/rxio/type-aliases/Fingerprint.md)[]

指纹数组
