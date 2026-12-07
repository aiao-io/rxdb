# validateFTSRegistrationAgainstEncryptedColumns()

```ts
function validateFTSRegistrationAgainstEncryptedColumns(args): void;
```

Defined in: [rxio-adapter-encrypted/src/metadata-validation.ts:337](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-encrypted/src/metadata-validation.ts#L337)

拒绝把加密列注册进 FTS 索引。

## Parameters

| Parameter         | Type                                                                                                                                         |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `args`            | \{ `entity`: [`EncryptedAwareEntity`](/api/rxio-adapter-encrypted/interfaces/EncryptedAwareEntity.md); `ftsColumns`: readonly `string`[]; \} |
| `args.entity`     | [`EncryptedAwareEntity`](/api/rxio-adapter-encrypted/interfaces/EncryptedAwareEntity.md)                                                     |
| `args.ftsColumns` | readonly `string`[]                                                                                                                          |

## Returns

`void`

## Throws

[EncryptedConfigurationError](/api/rxio-adapter-encrypted/classes/EncryptedConfigurationError.md) code 固定为 `encrypted_fts_forbidden`
