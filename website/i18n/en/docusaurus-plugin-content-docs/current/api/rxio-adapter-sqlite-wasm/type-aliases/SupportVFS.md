# SupportVFS

```ts
type SupportVFS = 'memory' | 'idb' | 'idb-memory' | 'opfs' | 'fs-handle';
```

Defined in: [rxio-adapter-sqlite-wasm/src/sqlite.interface.ts:15](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-wasm/src/sqlite.interface.ts#L15)

支持的 @subframe7536/sqlite-wasm 存储预设

- `memory`: `MemoryVFS` + wa-sqlite.wasm，纯内存
- `idb`: `IDBBatchAtomicVFS` + wa-sqlite-async.wasm，IndexedDB 持久化
- `idb-memory`: `IDBMirrorVFS` + wa-sqlite-async.wasm，内存 + IndexedDB 镜像
- `opfs`: `OPFSCoopSyncVFS` + wa-sqlite.wasm，OPFS（必须 Worker）
- `fs-handle`: `OPFSAnyContextVFS` + wa-sqlite-async.wasm，FileSystemDirectoryHandle
