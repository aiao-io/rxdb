# manifestId()

```ts
function manifestId(contentHash, holderId): string;
```

Defined in: [rx-plugin-p2p/src/manifest.ts:51](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-plugin-p2p/src/manifest.ts#L51)

创建清单主键，保证同一内容和持有者的写入幂等。

## Parameters

| Parameter     | Type     |
| ------------- | -------- |
| `contentHash` | `string` |
| `holderId`    | `string` |

## Returns

`string`
