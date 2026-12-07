# manifestId()

```ts
function manifestId(contentHash, holderId): string;
```

Defined in: [rxio-plugin-p2p/src/manifest.ts:51](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-p2p/src/manifest.ts#L51)

创建清单主键，保证同一内容和持有者的写入幂等。

## Parameters

| Parameter     | Type     |
| ------------- | -------- |
| `contentHash` | `string` |
| `holderId`    | `string` |

## Returns

`string`
