# MiniProgramWasmRuntime

Defined in: [packages/rx-adapter-miniprogram/src/mini-program.interface.ts:157](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-miniprogram/src/mini-program.interface.ts#L157)

小程序平台提供的 WASM 运行时（微信 `WXWebAssembly`、抖音 `TTWebAssembly`）。

## Methods

### instantiate() \{#instantiate\}

```ts
instantiate(path, imports): Promise<
  | MiniProgramWasmInstance
  | {
  instance: MiniProgramWasmInstance;
  module?: unknown;
}>;
```

Defined in: [packages/rx-adapter-miniprogram/src/mini-program.interface.ts:158](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-miniprogram/src/mini-program.interface.ts#L158)

#### Parameters

| Parameter | Type                  |
| --------- | --------------------- |
| `path`    | `string`              |
| `imports` | `WebAssembly.Imports` |

#### Returns

`Promise`&lt;
\| [`MiniProgramWasmInstance`](/api/rx-adapter-miniprogram/interfaces/MiniProgramWasmInstance.md)
\| \{
`instance`: [`MiniProgramWasmInstance`](/api/rx-adapter-miniprogram/interfaces/MiniProgramWasmInstance.md);
`module?`: `unknown`;
\}&gt;
