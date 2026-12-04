# LoadModuleOptions

```ts
type LoadModuleOptions = Pick<
  SqliteOptionsBase,
  'vfs' | 'async' | 'worker' | 'sharedWorker' | 'wasmPath' | 'locateFile' | 'cacheSizeKb' | 'batchTimeout'
>;
```

Defined in: [rx-adapter-wa-sqlite/src/sqlite.interface.ts:82](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-wa-sqlite/src/sqlite.interface.ts#L82)

wa-sqlite 模块加载与客户端初始化所需配置。
