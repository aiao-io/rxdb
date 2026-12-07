# createP2PFilesSource()

```ts
function createP2PFilesSource(session, id): P2PChunkSource;
```

Defined in: [rxio-plugin-p2p/src/files-protocol.ts:114](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-p2p/src/files-protocol.ts#L114)

把会话适配成 `transferP2PFile` 用的块来源。

## Parameters

| Parameter | Type                                                                  | Description                                                             |
| --------- | --------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `session` | [`P2PPeerSession`](/api/rxio-plugin-p2p/interfaces/P2PPeerSession.md) | -                                                                       |
| `id`      | `string`                                                              | 块来源的标识，用于隔离坏 peer 与汇报 `sourcesUsed`，例如对端的持有者 ID |

## Returns

[`P2PChunkSource`](/api/rxio-plugin-p2p/interfaces/P2PChunkSource.md)
