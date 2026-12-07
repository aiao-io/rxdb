# validateEncryptedPropertyMetadata()

```ts
function validateEncryptedPropertyMetadata(entity): void;
```

Defined in: [rxio-adapter-encrypted/src/metadata-validation.ts:232](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-encrypted/src/metadata-validation.ts#L232)

校验加密属性不能参与主键、外键、索引、唯一、排序、计算列或 FTS。

## Parameters

| Parameter | Type                                                                                     |
| --------- | ---------------------------------------------------------------------------------------- |
| `entity`  | [`EncryptedAwareEntity`](/api/rxio-adapter-encrypted/interfaces/EncryptedAwareEntity.md) |

## Returns

`void`

## Throws

[EncryptedConfigurationError](/api/rxio-adapter-encrypted/classes/EncryptedConfigurationError.md) 元数据组合不受支持
