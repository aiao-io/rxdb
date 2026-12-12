# LoadModuleOptions

```ts
type LoadModuleOptions = Pick<SqliteOptionsBase, 
  | "vfs"
  | "async"
  | "worker"
  | "sharedWorker"
  | "wasmPath"
  | "locateFile"
  | "cacheSizeKb"
  | "batchTimeout">;
```

Defined in: [rx-adapter-wa-sqlite/src/sqlite.interface.ts:82](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-wa-sqlite/src/sqlite.interface.ts#L82)

wa-sqlite 模块加载与客户端初始化所需配置。
