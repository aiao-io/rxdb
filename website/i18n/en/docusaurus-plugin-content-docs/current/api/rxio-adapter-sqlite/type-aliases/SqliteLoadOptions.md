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

Defined in: [rxio-adapter-sqlite/src/sqlite-official.interface.ts:57](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite/src/sqlite-official.interface.ts#L57)

`sqliteLoad` 接受的运行时选项，不包含 worker 与 repository 配置。
