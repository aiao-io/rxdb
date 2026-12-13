# createDevToolsSnapshotStore()

```ts
function createDevToolsSnapshotStore(ports): DevToolsSnapshotStore;
```

Defined in: [packages/rx-devtools/src/provider/snapshot.ts:360](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/provider/snapshot.ts#L360)

创建一个 session 级快照仓库。

## Parameters

| Parameter | Type                                                                            | Description      |
| --------- | ------------------------------------------------------------------------------- | ---------------- |
| `ports`   | [`DevToolsSnapshotPorts`](/api/rx-devtools/interfaces/DevToolsSnapshotPorts.md) | 时钟与物化来源。 |

## Returns

[`DevToolsSnapshotStore`](/api/rx-devtools/interfaces/DevToolsSnapshotStore.md)

一个 [DevToolsSnapshotStore](/api/rx-devtools/interfaces/DevToolsSnapshotStore.md)。
