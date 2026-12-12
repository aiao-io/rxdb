# createDevToolsSnapshotStore()

```ts
function createDevToolsSnapshotStore(ports): DevToolsSnapshotStore;
```

Defined in: [rx-devtools/src/provider/snapshot.ts:360](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/provider/snapshot.ts#L360)

创建一个 session 级快照仓库。

## Parameters

| Parameter | Type                                                                            | Description      |
| --------- | ------------------------------------------------------------------------------- | ---------------- |
| `ports`   | [`DevToolsSnapshotPorts`](/api/rx-devtools/interfaces/DevToolsSnapshotPorts.md) | 时钟与物化来源。 |

## Returns

[`DevToolsSnapshotStore`](/api/rx-devtools/interfaces/DevToolsSnapshotStore.md)

一个 [DevToolsSnapshotStore](/api/rx-devtools/interfaces/DevToolsSnapshotStore.md)。
