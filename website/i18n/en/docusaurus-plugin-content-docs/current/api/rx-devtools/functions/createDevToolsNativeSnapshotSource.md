# createDevToolsNativeSnapshotSource()

```ts
function createDevToolsNativeSnapshotSource(ports): DevToolsSnapshotSource;
```

Defined in: [native/native-snapshot-source.ts:117](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/native/native-snapshot-source.ts#L117)

建一个原生宿主的快照物化来源。

## Parameters

| Parameter | Type                                                                                        | Description                |
| --------- | ------------------------------------------------------------------------------------------- | -------------------------- |
| `ports`   | [`DevToolsNativeSnapshotPorts`](/api/rx-devtools/interfaces/DevToolsNativeSnapshotPorts.md) | 独占锁、epoch 与两侧读取。 |

## Returns

[`DevToolsSnapshotSource`](/api/rx-devtools/interfaces/DevToolsSnapshotSource.md)

可交给 [@aiao/rx-devtools!createDevToolsSnapshotStore](/api/rx-devtools/functions/createDevToolsSnapshotStore.md) 的来源。
