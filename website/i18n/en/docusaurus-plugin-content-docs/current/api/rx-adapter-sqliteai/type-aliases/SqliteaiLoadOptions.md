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

Defined in: [rx-adapter-sqliteai/src/sqliteai.interface.ts:54](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-sqliteai/src/sqliteai.interface.ts#L54)

`sqliteaiLoad` 接受的运行期选项子集（剥离 worker / repository 配置）。
