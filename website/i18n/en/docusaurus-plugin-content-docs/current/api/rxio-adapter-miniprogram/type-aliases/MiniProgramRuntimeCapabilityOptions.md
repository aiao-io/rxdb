# MiniProgramRuntimeCapabilityOptions

```ts
type MiniProgramRuntimeCapabilityOptions = Pick<
  WaSqliteMiniProgramBaseOptions,
  'moduleFactory' | 'wasmRuntime' | 'databaseRoot'
> &
  MiniProgramHostSelection;
```

Defined in: [rxio-adapter-miniprogram/src/runtime-capabilities.ts:23](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-miniprogram/src/runtime-capabilities.ts#L23)

运行时预检需要的配置：模块工厂、WASM 运行时、宿主，以及可选的数据库目录。

给了 `databaseRoot` 就不再要求宿主提供用户数据目录。
