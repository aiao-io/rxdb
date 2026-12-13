# loadWaSqliteMiniProgramModule()

```ts
function loadWaSqliteMiniProgramModule(options, host): Promise<WaSqliteEmscriptenModule>;
```

Defined in: [packages/rx-adapter-miniprogram/src/loader.ts:39](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-miniprogram/src/loader.ts#L39)

使用小程序 WASM 运行时加载同步 wa-sqlite Emscripten 模块。

## Parameters

| Parameter | Type                                                                                                                                                                     | Description                                                                  |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| `options` | `Pick`&lt;[`WaSqliteMiniProgramOptions`](/api/rx-adapter-miniprogram/interfaces/WaSqliteMiniProgramOptions.md), `"moduleFactory"` \| `"wasmPath"` \| `"wasmRuntime"`&gt; | 模块工厂、wasm 路径与 WASM 运行时                                            |
| `host`    | [`MiniProgramWasmHost`](/api/rx-adapter-miniprogram/type-aliases/MiniProgramWasmHost.md)                                                                                 | 宿主：`wasmRuntimeName` 用于报错，`defaultWasmPath` 在未传 `wasmPath` 时使用 |

## Returns

`Promise`&lt;[`WaSqliteEmscriptenModule`](/api/rx-adapter-miniprogram/interfaces/WaSqliteEmscriptenModule.md)&gt;
