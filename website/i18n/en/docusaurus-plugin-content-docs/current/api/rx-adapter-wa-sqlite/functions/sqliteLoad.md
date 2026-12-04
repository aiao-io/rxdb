# sqliteLoad()

```ts
function sqliteLoad(options): Promise<LoadedSqlite>;
```

Defined in: [rx-adapter-wa-sqlite/src/sqlite-load.utils.ts:356](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-wa-sqlite/src/sqlite-load.utils.ts#L356)

加载 wa-sqlite 模块并注册选定 VFS。

## Parameters

| Parameter | Type                                                                               |
| --------- | ---------------------------------------------------------------------------------- |
| `options` | [`LoadModuleOptions`](/api/rx-adapter-wa-sqlite/type-aliases/LoadModuleOptions.md) |

## Returns

`Promise`&lt;[`LoadedSqlite`](/api/rx-adapter-wa-sqlite/interfaces/LoadedSqlite.md)&gt;
