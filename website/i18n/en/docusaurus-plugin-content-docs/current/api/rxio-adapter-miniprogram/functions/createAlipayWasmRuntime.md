# createAlipayWasmRuntime()

```ts
function createAlipayWasmRuntime(my, webAssembly): MiniProgramWasmRuntime;
```

Defined in: [rxio-adapter-miniprogram/src/hosts/alipay-wasm.ts:113](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-miniprogram/src/hosts/alipay-wasm.ts#L113)

支付宝逻辑层的 wasm 运行时：按 readAlipayCodePackageWasm 取字节，交给标准 `WebAssembly.instantiate`。

支付宝文档只写了 Worker 里的 `MYWebAssembly`，逻辑层的标准 `WebAssembly` 是实测到的
（可行性矩阵 `undocumented` 的 `logic-layer-webassembly`）。建运行时不读文件，读文件与选源的错误都变成 reject。

## Parameters

| Parameter     | Type                                                                                                                                                          | Description                |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| `my`          | `Pick`&lt;[`MiniProgramAlipayApi`](/api/rxio-adapter-miniprogram/interfaces/MiniProgramAlipayApi.md), `"base64ToArrayBuffer"` \| `"getFileSystemManager"`&gt; | 支付宝全局 `my`            |
| `webAssembly` | [`AlipayStandardWasmApi`](/api/rxio-adapter-miniprogram/interfaces/AlipayStandardWasmApi.md)                                                                  | 逻辑层的标准 `WebAssembly` |

## Returns

[`MiniProgramWasmRuntime`](/api/rxio-adapter-miniprogram/interfaces/MiniProgramWasmRuntime.md)
