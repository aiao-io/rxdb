# decodeAiaoRxChangeEntityId()

```ts
function decodeAiaoRxChangeEntityId(value): AiaoRxEntityId;
```

Defined in: [packages/rx/src/system/change-codec.ts:383](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/system/change-codec.ts#L383)

[encodeAiaoRxChangeEntityId](/api/rx/functions/encodeAiaoRxChangeEntityId.md) 的反序列化。无前缀视为"未被编码过"，
直接返回原值（兼容老 AiaoRx 数据）。

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `value`   | `unknown` |

## Returns

[`AiaoRxEntityId`](/api/rx/type-aliases/AiaoRxEntityId.md)
