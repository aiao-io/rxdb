# LoadModuleOptions

```ts
type LoadModuleOptions = Pick<
  SqliteOptionsBase,
  'vfs' | 'async' | 'worker' | 'sharedWorker' | 'wasmPath' | 'locateFile' | 'cacheSizeKb' | 'batchTimeout'
>;
```

Defined in: [rxio-adapter-wa-sqlite/src/sqlite.interface.ts:82](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-wa-sqlite/src/sqlite.interface.ts#L82)

wa-sqlite 模块加载与客户端初始化所需配置。
