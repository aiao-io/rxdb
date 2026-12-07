# buildOo1InitOptions()

```ts
function buildOo1InitOptions(options?): Record<string, unknown>;
```

Defined in: [rxio-adapter-sqlite-core/src/sqlite-oo1-load.utils.ts:240](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/sqlite-oo1-load.utils.ts#L240)

从 `Oo1LoadOptions` 构造 Emscripten 模块初始化对象（喂给 `sqlite3InitModule`）。

合并 `printErr` / `print` / `locateFile`，缺失时使用 defaultPrintErr。

## Parameters

| Parameter  | Type                                                                           | Description |
| ---------- | ------------------------------------------------------------------------------ | ----------- |
| `options?` | [`Oo1LoadOptions`](/api/rxio-adapter-sqlite-core/interfaces/Oo1LoadOptions.md) | 加载选项    |

## Returns

`Record`&lt;`string`, `unknown`&gt;

可直接传给 sqlite3 模块工厂的配置对象
