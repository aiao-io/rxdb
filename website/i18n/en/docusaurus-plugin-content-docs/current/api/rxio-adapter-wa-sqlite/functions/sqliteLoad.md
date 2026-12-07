# sqliteLoad()

```ts
function sqliteLoad(options): Promise<LoadedSqlite>;
```

Defined in: [rxio-adapter-wa-sqlite/src/sqlite-load.utils.ts:356](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-wa-sqlite/src/sqlite-load.utils.ts#L356)

加载 wa-sqlite 模块并注册选定 VFS。

## Parameters

| Parameter | Type                                                                                 |
| --------- | ------------------------------------------------------------------------------------ |
| `options` | [`LoadModuleOptions`](/api/rxio-adapter-wa-sqlite/type-aliases/LoadModuleOptions.md) |

## Returns

`Promise`&lt;[`LoadedSqlite`](/api/rxio-adapter-wa-sqlite/interfaces/LoadedSqlite.md)&gt;
