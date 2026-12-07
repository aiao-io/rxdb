# parseRxDBEntityIdentityKey()

```ts
function parseRxDBEntityIdentityKey(key): RxDBEntityId;
```

Defined in: [rxio/src/system/change-codec.ts:484](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/change-codec.ts#L484)

[getRxDBEntityIdentityKey](/api/rxio/functions/getRxDBEntityIdentityKey.md) 的逆运算；不带前缀时视为"非身份键"，
原样返回 —— 这样 `parseRxDBEntityIdentityKey(decodeRxDBEntityIdentityKey(x)) === x`
对任意字符串 `x` 都不抛错，调用方可以无条件来回转。

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `key`     | `string` |

## Returns

[`RxDBEntityId`](/api/rxio/type-aliases/RxDBEntityId.md)
