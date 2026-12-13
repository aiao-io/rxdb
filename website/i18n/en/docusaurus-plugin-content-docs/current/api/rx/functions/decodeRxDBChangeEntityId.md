# decodeRxDBChangeEntityId()

```ts
function decodeRxDBChangeEntityId(value): RxDBEntityId;
```

Defined in: [rx/src/system/change-codec.ts:383](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/system/change-codec.ts#L383)

[encodeRxDBChangeEntityId](/api/rx/functions/encodeRxDBChangeEntityId.md) 的反序列化。无前缀视为"未被编码过"，
直接返回原值（兼容老 RxDB 数据）。

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `value`   | `unknown` |

## Returns

[`RxDBEntityId`](/api/rx/type-aliases/RxDBEntityId.md)
