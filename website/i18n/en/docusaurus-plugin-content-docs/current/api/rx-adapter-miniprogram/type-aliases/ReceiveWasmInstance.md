# ReceiveWasmInstance

```ts
type ReceiveWasmInstance = (instance, module?) => void;
```

Defined in: [rx-adapter-miniprogram/src/mini-program.interface.ts:181](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-miniprogram/src/mini-program.interface.ts#L181)

Emscripten 自定义实例化回调。

## Parameters

| Parameter  | Type                                                                                           |
| ---------- | ---------------------------------------------------------------------------------------------- |
| `instance` | [`MiniProgramWasmInstance`](/api/rx-adapter-miniprogram/interfaces/MiniProgramWasmInstance.md) |
| `module?`  | `unknown`                                                                                      |

## Returns

`void`
