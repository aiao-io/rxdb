# loadWaSqliteMiniProgramModule()

```ts
function loadWaSqliteMiniProgramModule(options, host): Promise<WaSqliteEmscriptenModule>;
```

Defined in: [rxio-adapter-miniprogram/src/loader.ts:39](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-miniprogram/src/loader.ts#L39)

使用小程序 WASM 运行时加载同步 wa-sqlite Emscripten 模块。

## Parameters

| Parameter | Type                                                                                                                                                                       | Description                                                                  |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `options` | `Pick`&lt;[`WaSqliteMiniProgramOptions`](/api/rxio-adapter-miniprogram/interfaces/WaSqliteMiniProgramOptions.md), `"moduleFactory"` \| `"wasmPath"` \| `"wasmRuntime"`&gt; | 模块工厂、wasm 路径与 WASM 运行时                                            |
| `host`    | [`MiniProgramWasmHost`](/api/rxio-adapter-miniprogram/type-aliases/MiniProgramWasmHost.md)                                                                                 | 宿主：`wasmRuntimeName` 用于报错，`defaultWasmPath` 在未传 `wasmPath` 时使用 |

## Returns

`Promise`&lt;[`WaSqliteEmscriptenModule`](/api/rxio-adapter-miniprogram/interfaces/WaSqliteEmscriptenModule.md)&gt;
