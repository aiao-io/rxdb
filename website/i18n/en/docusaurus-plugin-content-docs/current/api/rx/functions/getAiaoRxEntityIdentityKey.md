# getAiaoRxEntityIdentityKey()

```ts
function getAiaoRxEntityIdentityKey(id): string;
```

Defined in: [packages/rx/src/system/change-codec.ts:476](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/system/change-codec.ts#L476)

计算一个稳定可索引的"身份键"字符串：`rxid1:` + 编码字节的 hex。

用作加密 adapter 的目录分桶主键（`Map<identityKey, encryptedData>`）。
不会与原始 ID 撞键 —— 前缀是固定的非空字符串，绝不可能出现在合法 ID 里。

## Parameters

| Parameter | Type                                                       |
| --------- | ---------------------------------------------------------- |
| `id`      | [`AiaoRxEntityId`](/api/rx/type-aliases/AiaoRxEntityId.md) |

## Returns

`string`
