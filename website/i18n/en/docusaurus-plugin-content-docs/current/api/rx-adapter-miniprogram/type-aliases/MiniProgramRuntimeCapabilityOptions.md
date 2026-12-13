# MiniProgramRuntimeCapabilityOptions

```ts
type MiniProgramRuntimeCapabilityOptions = Pick<
  WaSqliteMiniProgramBaseOptions,
  'moduleFactory' | 'wasmRuntime' | 'databaseRoot'
> &
  MiniProgramHostSelection;
```

Defined in: [packages/rx-adapter-miniprogram/src/runtime-capabilities.ts:23](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-miniprogram/src/runtime-capabilities.ts#L23)

运行时预检需要的配置：模块工厂、WASM 运行时、宿主，以及可选的数据库目录。

给了 `databaseRoot` 就不再要求宿主提供用户数据目录。
