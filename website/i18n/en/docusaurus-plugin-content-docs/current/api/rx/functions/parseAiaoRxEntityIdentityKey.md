# parseAiaoRxEntityIdentityKey()

```ts
function parseAiaoRxEntityIdentityKey(key): AiaoRxEntityId;
```

Defined in: [packages/rx/src/system/change-codec.ts:484](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/system/change-codec.ts#L484)

[getAiaoRxEntityIdentityKey](/api/rx/functions/getAiaoRxEntityIdentityKey.md) 的逆运算；不带前缀时视为"非身份键"，
原样返回 —— 这样 `parseAiaoRxEntityIdentityKey(decodeAiaoRxEntityIdentityKey(x)) === x`
对任意字符串 `x` 都不抛错，调用方可以无条件来回转。

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `key`     | `string` |

## Returns

[`AiaoRxEntityId`](/api/rx/type-aliases/AiaoRxEntityId.md)
