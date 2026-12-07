# WaSqliteModuleFactory

```ts
type WaSqliteModuleFactory = (options) => Promise<WaSqliteEmscriptenModule> | WaSqliteEmscriptenModule;
```

Defined in: [rxio-adapter-miniprogram/src/mini-program.interface.ts:192](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-miniprogram/src/mini-program.interface.ts#L192)

wa-sqlite Emscripten glue 导出的模块工厂，由 `loadSubframeModuleFactory()` 提供。

## Parameters

| Parameter | Type                                                                                                       |
| --------- | ---------------------------------------------------------------------------------------------------------- |
| `options` | [`WaSqliteModuleFactoryOptions`](/api/rxio-adapter-miniprogram/interfaces/WaSqliteModuleFactoryOptions.md) |

## Returns

\| `Promise`&lt;[`WaSqliteEmscriptenModule`](/api/rxio-adapter-miniprogram/interfaces/WaSqliteEmscriptenModule.md)&gt;
\| [`WaSqliteEmscriptenModule`](/api/rxio-adapter-miniprogram/interfaces/WaSqliteEmscriptenModule.md)
