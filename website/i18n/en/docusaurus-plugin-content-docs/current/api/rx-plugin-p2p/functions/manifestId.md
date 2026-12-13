# manifestId()

```ts
function manifestId(contentHash, holderId): string;
```

Defined in: [packages/rx-plugin-p2p/src/manifest.ts:51](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-p2p/src/manifest.ts#L51)

创建清单主键，保证同一内容和持有者的写入幂等。

## Parameters

| Parameter     | Type     |
| ------------- | -------- |
| `contentHash` | `string` |
| `holderId`    | `string` |

## Returns

`string`
