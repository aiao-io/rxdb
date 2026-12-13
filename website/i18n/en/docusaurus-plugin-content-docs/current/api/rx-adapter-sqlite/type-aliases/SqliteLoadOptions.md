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

Defined in: [rx-adapter-sqlite/src/sqlite-official.interface.ts:57](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-sqlite/src/sqlite-official.interface.ts#L57)

`sqliteLoad` 接受的运行时选项，不包含 worker 与 repository 配置。
