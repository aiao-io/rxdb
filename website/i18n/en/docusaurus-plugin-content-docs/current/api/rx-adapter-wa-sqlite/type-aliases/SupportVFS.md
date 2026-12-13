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

Defined in: [packages/rx-adapter-wa-sqlite/src/sqlite.interface.ts:8](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-wa-sqlite/src/sqlite.interface.ts#L8)

支持的虚拟文件系统类型。
