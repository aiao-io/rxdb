# parseRxDBEntityIdentityKey()

```ts
function parseRxDBEntityIdentityKey(key): RxDBEntityId;
```

Defined in: [rx/src/system/change-codec.ts:484](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/system/change-codec.ts#L484)

[getRxDBEntityIdentityKey](/api/rx/functions/getRxDBEntityIdentityKey.md) 的逆运算；不带前缀时视为"非身份键"，
原样返回 —— 这样 `parseRxDBEntityIdentityKey(decodeRxDBEntityIdentityKey(x)) === x`
对任意字符串 `x` 都不抛错，调用方可以无条件来回转。

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `key`     | `string` |

## Returns

[`RxDBEntityId`](/api/rx/type-aliases/RxDBEntityId.md)
