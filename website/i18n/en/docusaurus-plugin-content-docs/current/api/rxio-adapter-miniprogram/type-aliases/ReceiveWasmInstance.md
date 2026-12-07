# ReceiveWasmInstance

```ts
type ReceiveWasmInstance = (instance, module?) => void;
```

Defined in: [rxio-adapter-miniprogram/src/mini-program.interface.ts:181](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-miniprogram/src/mini-program.interface.ts#L181)

Emscripten 自定义实例化回调。

## Parameters

| Parameter  | Type                                                                                             |
| ---------- | ------------------------------------------------------------------------------------------------ |
| `instance` | [`MiniProgramWasmInstance`](/api/rxio-adapter-miniprogram/interfaces/MiniProgramWasmInstance.md) |
| `module?`  | `unknown`                                                                                        |

## Returns

`void`
