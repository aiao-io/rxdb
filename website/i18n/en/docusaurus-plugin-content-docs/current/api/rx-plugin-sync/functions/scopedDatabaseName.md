# scopedDatabaseName()

```ts
function scopedDatabaseName(baseName, identity): string;
```

Defined in: [rx-plugin-sync/src/scoped-sync.ts:320](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-sync/src/scoped-sync.ts#L320)

按身份算本地库名

## Parameters

| Parameter  | Type                                                 | Description                      |
| ---------- | ---------------------------------------------------- | -------------------------------- |
| `baseName` | `string`                                             | 应用自己的库名，首尾空白会被去掉 |
| `identity` | [`RxDBIdentity`](/api/rx/interfaces/RxDBIdentity.md) | 调用者身份                       |

## Returns

`string`

与 `getRxDBIdentityDatabaseName()` 相同的结果

## Throws

RxDBError 基础名为空
