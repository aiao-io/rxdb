# LoadModuleOptions

```ts
type LoadModuleOptions = Pick<
  SqliteOptionsBase,
  'vfs' | 'async' | 'worker' | 'sharedWorker' | 'wasmPath' | 'locateFile' | 'cacheSizeKb' | 'batchTimeout'
>;
```

Defined in: [packages/rx-adapter-wa-sqlite/src/sqlite.interface.ts:82](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-wa-sqlite/src/sqlite.interface.ts#L82)

wa-sqlite 模块加载与客户端初始化所需配置。
