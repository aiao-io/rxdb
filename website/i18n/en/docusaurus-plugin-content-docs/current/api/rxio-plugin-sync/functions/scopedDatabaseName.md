# scopedDatabaseName()

```ts
function scopedDatabaseName(baseName, identity): string;
```

Defined in: [rxio-plugin-sync/src/scoped-sync.ts:320](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-sync/src/scoped-sync.ts#L320)

按身份算本地库名

## Parameters

| Parameter  | Type                                                   | Description                      |
| ---------- | ------------------------------------------------------ | -------------------------------- |
| `baseName` | `string`                                               | 应用自己的库名，首尾空白会被去掉 |
| `identity` | [`RxDBIdentity`](/api/rxio/interfaces/RxDBIdentity.md) | 调用者身份                       |

## Returns

`string`

与 `getRxDBIdentityDatabaseName()` 相同的结果

## Throws

RxDBError 基础名为空
