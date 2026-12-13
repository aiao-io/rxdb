# ReceiveWasmInstance

```ts
type ReceiveWasmInstance = (instance, module?) => void;
```

Defined in: [rx-adapter-miniprogram/src/mini-program.interface.ts:181](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-miniprogram/src/mini-program.interface.ts#L181)

Emscripten 自定义实例化回调。

## Parameters

| Parameter  | Type                                                                                           |
| ---------- | ---------------------------------------------------------------------------------------------- |
| `instance` | [`MiniProgramWasmInstance`](/api/rx-adapter-miniprogram/interfaces/MiniProgramWasmInstance.md) |
| `module?`  | `unknown`                                                                                      |

## Returns

`void`
