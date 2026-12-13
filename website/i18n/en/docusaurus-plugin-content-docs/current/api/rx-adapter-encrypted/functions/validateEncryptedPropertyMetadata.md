# validateEncryptedPropertyMetadata()

```ts
function validateEncryptedPropertyMetadata(entity): void;
```

Defined in: [packages/rx-adapter-encrypted/src/metadata-validation.ts:232](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-encrypted/src/metadata-validation.ts#L232)

校验加密属性不能参与主键、外键、索引、唯一、排序、计算列或 FTS。

## Parameters

| Parameter | Type                                                                                   |
| --------- | -------------------------------------------------------------------------------------- |
| `entity`  | [`EncryptedAwareEntity`](/api/rx-adapter-encrypted/interfaces/EncryptedAwareEntity.md) |

## Returns

`void`

## Throws

[EncryptedConfigurationError](/api/rx-adapter-encrypted/classes/EncryptedConfigurationError.md) 元数据组合不受支持
