# AlipayStandardWasmApi

Defined in: [rxio-adapter-miniprogram/src/hosts/alipay-api.ts:56](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-miniprogram/src/hosts/alipay-api.ts#L56)

逻辑层的标准 `WebAssembly` 子集。

支付宝文档只写了 Worker 里的 `MYWebAssembly`（按代码包路径实例化），逻辑层的标准 `WebAssembly` 没有文档承诺，
模拟器与 iOS 实测都有：可行性矩阵 `undocumented` 的 `logic-layer-webassembly`。

## Methods

### instantiate() \{#instantiate\}

```ts
instantiate(bytes, imports): Promise<{
  instance: {
     exports: WebAssembly.Exports;
  };
  module?: unknown;
}>;
```

Defined in: [rxio-adapter-miniprogram/src/hosts/alipay-api.ts:57](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-miniprogram/src/hosts/alipay-api.ts#L57)

#### Parameters

| Parameter | Type                              |
| --------- | --------------------------------- |
| `bytes`   | `Uint8Array`&lt;`ArrayBuffer`&gt; |
| `imports` | `WebAssembly.Imports`             |

#### Returns

`Promise`&lt;\{
`instance`: \{
`exports`: `WebAssembly.Exports`;
\};
`module?`: `unknown`;
\}&gt;
