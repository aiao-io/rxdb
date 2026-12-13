# SqliteLoadOptions

```ts
type SqliteLoadOptions = Pick<
  SqliteOfficialOptionsBase,
  | 'opfs'
  | 'wasmPath'
  | 'opfsProxyPath'
  | 'locateFile'
  | 'print'
  | 'printErr'
  | 'cacheSizeKb'
  | 'batchTimeout'
  | 'opfsFallback'
>;
```

Defined in: [packages/rx-adapter-sqlite/src/sqlite-official.interface.ts:57](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite/src/sqlite-official.interface.ts#L57)

`sqliteLoad` 接受的运行时选项，不包含 worker 与 repository 配置。
