# checkMiniProgramRuntimeCapabilities()

```ts
function checkMiniProgramRuntimeCapabilities(options): readonly MiniProgramRuntimeCapability[];
```

Defined in: [rxio-adapter-miniprogram/src/runtime-capabilities.ts:103](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-miniprogram/src/runtime-capabilities.ts#L103)

检查小程序逻辑层运行完整 RxDB/wa-sqlite 所需的能力。

平台相关能力名取自宿主（微信为 `WXWebAssembly.instantiate` / `wx.*`）；
未知平台 id 直接抛 `MiniProgramUnknownPlatformError`。

## Parameters

| Parameter | Type                                                                                                                       |
| --------- | -------------------------------------------------------------------------------------------------------------------------- |
| `options` | [`MiniProgramRuntimeCapabilityOptions`](/api/rxio-adapter-miniprogram/type-aliases/MiniProgramRuntimeCapabilityOptions.md) |

## Returns

readonly [`MiniProgramRuntimeCapability`](/api/rxio-adapter-miniprogram/interfaces/MiniProgramRuntimeCapability.md)[]
