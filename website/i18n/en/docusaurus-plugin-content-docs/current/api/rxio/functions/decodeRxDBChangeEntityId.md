# decodeRxDBChangeEntityId()

```ts
function decodeRxDBChangeEntityId(value): RxDBEntityId;
```

Defined in: [rxio/src/system/change-codec.ts:383](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/change-codec.ts#L383)

[encodeRxDBChangeEntityId](/api/rxio/functions/encodeRxDBChangeEntityId.md) 的反序列化。无前缀视为"未被编码过"，
直接返回原值（兼容老 RxDB 数据）。

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `value`   | `unknown` |

## Returns

[`RxDBEntityId`](/api/rxio/type-aliases/RxDBEntityId.md)
