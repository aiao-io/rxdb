# MiniProgramWasmRuntime

Defined in: [rxio-adapter-miniprogram/src/mini-program.interface.ts:157](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-miniprogram/src/mini-program.interface.ts#L157)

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

Defined in: [rxio-adapter-miniprogram/src/mini-program.interface.ts:158](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-miniprogram/src/mini-program.interface.ts#L158)

#### Parameters

| Parameter | Type                  |
| --------- | --------------------- |
| `path`    | `string`              |
| `imports` | `WebAssembly.Imports` |

#### Returns

`Promise`&lt;
\| [`MiniProgramWasmInstance`](/api/rxio-adapter-miniprogram/interfaces/MiniProgramWasmInstance.md)
\| \{
`instance`: [`MiniProgramWasmInstance`](/api/rxio-adapter-miniprogram/interfaces/MiniProgramWasmInstance.md);
`module?`: `unknown`;
\}&gt;
