# getFingerprintByEntity()

```ts
function getFingerprintByEntity<T>(entity): Fingerprint[];
```

Defined in: [rx/src/repository/fingerprint.utils.ts:30](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/repository/fingerprint.utils.ts#L30)

单个实体指纹计算

## Type Parameters

| Type Parameter                                                                                 |
| ---------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rx/type-aliases/EntityType.md) |

## Parameters

| Parameter | Type                                               | Description      |
| --------- | -------------------------------------------------- | ---------------- |
| `entity`  | `InstanceType`&lt;`T`&gt; \| `null` \| `undefined` | 要计算指纹的实体 |

## Returns

[`Fingerprint`](/api/rx/type-aliases/Fingerprint.md)[]

指纹数组
