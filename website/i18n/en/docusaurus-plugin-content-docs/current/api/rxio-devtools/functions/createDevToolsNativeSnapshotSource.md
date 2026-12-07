# createDevToolsNativeSnapshotSource()

```ts
function createDevToolsNativeSnapshotSource(ports): DevToolsSnapshotSource;
```

Defined in: [native/native-snapshot-source.ts:117](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/native/native-snapshot-source.ts#L117)

建一个原生宿主的快照物化来源。

## Parameters

| Parameter | Type                                                                                          | Description                |
| --------- | --------------------------------------------------------------------------------------------- | -------------------------- |
| `ports`   | [`DevToolsNativeSnapshotPorts`](/api/rxio-devtools/interfaces/DevToolsNativeSnapshotPorts.md) | 独占锁、epoch 与两侧读取。 |

## Returns

[`DevToolsSnapshotSource`](/api/rxio-devtools/interfaces/DevToolsSnapshotSource.md)

可交给 [@aiao/rxio-devtools!createDevToolsSnapshotStore](/api/rxio-devtools/functions/createDevToolsSnapshotStore.md) 的来源。
