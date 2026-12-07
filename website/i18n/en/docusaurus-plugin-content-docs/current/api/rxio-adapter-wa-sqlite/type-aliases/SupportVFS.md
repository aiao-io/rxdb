# SupportVFS

```ts
type SupportVFS =
  | 'MemoryVFS'
  | 'MemoryAsyncVFS'
  | 'IDBBatchAtomicVFS'
  | 'IDBMirrorVFS'
  | 'AccessHandlePoolVFS'
  | 'OPFSAdaptiveVFS'
  | 'OPFSAnyContextVFS'
  | 'OPFSCoopSyncVFS'
  | 'OPFSWriteAheadVFS';
```

Defined in: [rxio-adapter-wa-sqlite/src/sqlite.interface.ts:8](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-wa-sqlite/src/sqlite.interface.ts#L8)

支持的虚拟文件系统类型。
