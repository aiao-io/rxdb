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

Defined in: [packages/rx-adapter-sqliteai/src/sqliteai.interface.ts:54](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqliteai/src/sqliteai.interface.ts#L54)

`sqliteaiLoad` 接受的运行期选项子集（剥离 worker / repository 配置）。
