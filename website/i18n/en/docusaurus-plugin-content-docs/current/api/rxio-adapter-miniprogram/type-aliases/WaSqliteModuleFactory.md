# WaSqliteModuleFactory

```ts
type WaSqliteModuleFactory = (options) => Promise<WaSqliteEmscriptenModule> | WaSqliteEmscriptenModule;
```

Defined in: [rxio-adapter-miniprogram/src/mini-program.interface.ts:192](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-miniprogram/src/mini-program.interface.ts#L192)

wa-sqlite Emscripten glue 导出的模块工厂，由 `loadSubframeModuleFactory()` 提供。

## Parameters

| Parameter | Type                                                                                                       |
| --------- | ---------------------------------------------------------------------------------------------------------- |
| `options` | [`WaSqliteModuleFactoryOptions`](/api/rxio-adapter-miniprogram/interfaces/WaSqliteModuleFactoryOptions.md) |

## Returns

\| `Promise`&lt;[`WaSqliteEmscriptenModule`](/api/rxio-adapter-miniprogram/interfaces/WaSqliteEmscriptenModule.md)&gt;
\| [`WaSqliteEmscriptenModule`](/api/rxio-adapter-miniprogram/interfaces/WaSqliteEmscriptenModule.md)
