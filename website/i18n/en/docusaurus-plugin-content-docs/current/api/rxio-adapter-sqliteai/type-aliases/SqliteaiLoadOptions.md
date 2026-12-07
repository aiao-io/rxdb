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

Defined in: [rxio-adapter-sqliteai/src/sqliteai.interface.ts:54](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqliteai/src/sqliteai.interface.ts#L54)

`sqliteaiLoad` 接受的运行期选项子集（剥离 worker / repository 配置）。
