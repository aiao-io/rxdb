# sqliteaiLoad()

```ts
function sqliteaiLoad(options?): Promise<Oo1Static>;
```

Defined in: [packages/rx-adapter-sqliteai/src/sqliteai-load.utils.ts:46](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqliteai/src/sqliteai-load.utils.ts#L46)

加载 SqliteAI WASM 模块（带模块级缓存）。

第一次调用会下载并初始化 WASM；之后调用复用缓存的 `Oo1Static`。
若新调用需要 OPFS proxy patch 而缓存模块未启用过，会重新加载一次以应用 patch。

## Parameters

| Parameter  | Type                                                                                  | Description                                  |
| ---------- | ------------------------------------------------------------------------------------- | -------------------------------------------- |
| `options?` | [`SqliteaiLoadOptions`](/api/rx-adapter-sqliteai/type-aliases/SqliteaiLoadOptions.md) | 加载选项（含 OPFS / wasmPath / printErr 等） |

## Returns

`Promise`&lt;[`Oo1Static`](/api/rx-adapter-sqlite-core/interfaces/Oo1Static.md)&gt;

共享的 `Oo1Static` 实例
