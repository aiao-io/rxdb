# createDevToolsSnapshotStore()

```ts
function createDevToolsSnapshotStore(ports): DevToolsSnapshotStore;
```

Defined in: [provider/snapshot.ts:360](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/provider/snapshot.ts#L360)

创建一个 session 级快照仓库。

## Parameters

| Parameter | Type                                                                              | Description      |
| --------- | --------------------------------------------------------------------------------- | ---------------- |
| `ports`   | [`DevToolsSnapshotPorts`](/api/rxio-devtools/interfaces/DevToolsSnapshotPorts.md) | 时钟与物化来源。 |

## Returns

[`DevToolsSnapshotStore`](/api/rxio-devtools/interfaces/DevToolsSnapshotStore.md)

一个 [DevToolsSnapshotStore](/api/rxio-devtools/interfaces/DevToolsSnapshotStore.md)。
