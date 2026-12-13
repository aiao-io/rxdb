# ReceiveWasmInstance

```ts
type ReceiveWasmInstance = (instance, module?) => void;
```

Defined in: [packages/rx-adapter-miniprogram/src/mini-program.interface.ts:181](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-miniprogram/src/mini-program.interface.ts#L181)

Emscripten 自定义实例化回调。

## Parameters

| Parameter  | Type                                                                                           |
| ---------- | ---------------------------------------------------------------------------------------------- |
| `instance` | [`MiniProgramWasmInstance`](/api/rx-adapter-miniprogram/interfaces/MiniProgramWasmInstance.md) |
| `module?`  | `unknown`                                                                                      |

## Returns

`void`
