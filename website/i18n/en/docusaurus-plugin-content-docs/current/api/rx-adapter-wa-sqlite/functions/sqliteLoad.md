# sqliteLoad()

```ts
function sqliteLoad(options): Promise<LoadedSqlite>;
```

Defined in: [packages/rx-adapter-wa-sqlite/src/sqlite-load.utils.ts:356](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-wa-sqlite/src/sqlite-load.utils.ts#L356)

加载 wa-sqlite 模块并注册选定 VFS。

## Parameters

| Parameter | Type                                                                               |
| --------- | ---------------------------------------------------------------------------------- |
| `options` | [`LoadModuleOptions`](/api/rx-adapter-wa-sqlite/type-aliases/LoadModuleOptions.md) |

## Returns

`Promise`&lt;[`LoadedSqlite`](/api/rx-adapter-wa-sqlite/interfaces/LoadedSqlite.md)&gt;
