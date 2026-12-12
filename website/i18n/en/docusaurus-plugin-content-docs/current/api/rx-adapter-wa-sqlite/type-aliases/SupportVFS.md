# SupportVFS

```ts
type SupportVFS = 
  | "MemoryVFS"
  | "MemoryAsyncVFS"
  | "IDBBatchAtomicVFS"
  | "IDBMirrorVFS"
  | "AccessHandlePoolVFS"
  | "OPFSAdaptiveVFS"
  | "OPFSAnyContextVFS"
  | "OPFSCoopSyncVFS"
  | "OPFSWriteAheadVFS";
```

Defined in: [rx-adapter-wa-sqlite/src/sqlite.interface.ts:8](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-wa-sqlite/src/sqlite.interface.ts#L8)

支持的虚拟文件系统类型。
