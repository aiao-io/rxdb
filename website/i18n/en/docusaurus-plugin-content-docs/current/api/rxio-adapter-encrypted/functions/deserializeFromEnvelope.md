# deserializeFromEnvelope()

```ts
function deserializeFromEnvelope(bytes, property): unknown;
```

Defined in: [rxio-adapter-encrypted/src/serialize.ts:128](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-encrypted/src/serialize.ts#L128)

按持久化时的属性类型把已认证明文字节还原为业务值。

`null` 不会进入本函数；adapter 应直接返回数据库 NULL。结构化值、boolean、number、integer、
bigint 与 date 均严格校验，避免把损坏负载静默改写成合法业务值。`binary` 返回独立副本。

## Parameters

| Parameter  | Type           |
| ---------- | -------------- |
| `bytes`    | `Uint8Array`   |
| `property` | `PropertyLike` |

## Returns

`unknown`

## Throws

[EncryptedDecryptError](/api/rxio-adapter-encrypted/classes/EncryptedDecryptError.md) 负载无法按声明的持久化类型解码
