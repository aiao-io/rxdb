# EncryptedEntityResolver

```ts
type EncryptedEntityResolver = (entityName, namespace?) => EncryptedAwareEntity | undefined;
```

Defined in: [rxio-adapter-encrypted/src/metadata-validation.ts:63](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-encrypted/src/metadata-validation.ts#L63)

按实体名与可选 namespace 解析关系目标元数据。返回 `undefined` 会使跨实体查询 fail-closed。

## Parameters

| Parameter    | Type     |
| ------------ | -------- |
| `entityName` | `string` |
| `namespace?` | `string` |

## Returns

\| [`EncryptedAwareEntity`](/api/rxio-adapter-encrypted/interfaces/EncryptedAwareEntity.md)
\| `undefined`
