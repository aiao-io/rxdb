# getRxDBEntityIdentityKey()

```ts
function getRxDBEntityIdentityKey(id): string;
```

Defined in: [rx/src/system/change-codec.ts:476](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/system/change-codec.ts#L476)

计算一个稳定可索引的"身份键"字符串：`rxid1:` + 编码字节的 hex。

用作加密 adapter 的目录分桶主键（`Map<identityKey, encryptedData>`）。
不会与原始 ID 撞键 —— 前缀是固定的非空字符串，绝不可能出现在合法 ID 里。

## Parameters

| Parameter | Type                                                   |
| --------- | ------------------------------------------------------ |
| `id`      | [`RxDBEntityId`](/api/rx/type-aliases/RxDBEntityId.md) |

## Returns

`string`
