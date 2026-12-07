# SqliteaiLoadOptions

```ts
type SqliteaiLoadOptions = Pick<
  SqliteaiOptionsBase,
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

Defined in: [rxio-adapter-sqliteai/src/sqliteai.interface.ts:54](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqliteai/src/sqliteai.interface.ts#L54)

`sqliteaiLoad` 接受的运行期选项子集（剥离 worker / repository 配置）。
