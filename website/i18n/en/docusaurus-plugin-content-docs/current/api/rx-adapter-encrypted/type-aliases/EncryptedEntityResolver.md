# EncryptedEntityResolver

```ts
type EncryptedEntityResolver = (entityName, namespace?) => EncryptedAwareEntity | undefined;
```

Defined in: [rx-adapter-encrypted/src/metadata-validation.ts:63](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-encrypted/src/metadata-validation.ts#L63)

按实体名与可选 namespace 解析关系目标元数据。返回 `undefined` 会使跨实体查询 fail-closed。

## Parameters

| Parameter    | Type     |
| ------------ | -------- |
| `entityName` | `string` |
| `namespace?` | `string` |

## Returns

\| [`EncryptedAwareEntity`](/api/rx-adapter-encrypted/interfaces/EncryptedAwareEntity.md)
\| `undefined`
