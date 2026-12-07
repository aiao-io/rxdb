# getFingerprintPrimitive()

```ts
function getFingerprintPrimitive<T>(value): Fingerprint[];
```

Defined in: [rxio/src/repository/fingerprint.utils.ts:21](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/repository/fingerprint.utils.ts#L21)

值类型指纹计算
用于 count 等返回原始值的查询

## Type Parameters

| Type Parameter                                                                                     |
| -------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-t"></a> `T` _extends_ [`Fingerprint`](/api/rxio/type-aliases/Fingerprint.md) |

## Parameters

| Parameter | Type         | Description    |
| --------- | ------------ | -------------- |
| `value`   | `T` \| `T`[] | 要计算指纹的值 |

## Returns

[`Fingerprint`](/api/rxio/type-aliases/Fingerprint.md)[]

指纹数组
