# scopedDatabaseName()

```ts
function scopedDatabaseName(baseName, identity): string;
```

Defined in: [packages/rx-plugin-sync/src/scoped-sync.ts:320](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-sync/src/scoped-sync.ts#L320)

按身份算本地库名

## Parameters

| Parameter  | Type                                                     | Description                      |
| ---------- | -------------------------------------------------------- | -------------------------------- |
| `baseName` | `string`                                                 | 应用自己的库名，首尾空白会被去掉 |
| `identity` | [`AiaoRxIdentity`](/api/rx/interfaces/AiaoRxIdentity.md) | 调用者身份                       |

## Returns

`string`

与 `getAiaoRxIdentityDatabaseName()` 相同的结果

## Throws

AiaoRxError 基础名为空
