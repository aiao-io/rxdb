# DESKTOP_DEFAULT_DATABASE_SUFFIX

```ts
const DESKTOP_DEFAULT_DATABASE_SUFFIX: '.sqlite3' = '.sqlite3';
```

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-options.interface.d.ts:11](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-options.interface.d.ts#L11)

由 RxDB 数据库名推导逻辑文件名时补的后缀。

## Remarks

带扩展名是为了让用户在自己的应用数据目录里一眼认出这是个 SQLite 文件，
而不是一堆看不出用途的裸名字。
