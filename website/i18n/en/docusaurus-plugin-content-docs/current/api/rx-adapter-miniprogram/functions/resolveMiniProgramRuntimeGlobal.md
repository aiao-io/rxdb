# resolveMiniProgramRuntimeGlobal()

```ts
function resolveMiniProgramRuntimeGlobal(host): typeof globalThis;
```

Defined in: [packages/rx-adapter-miniprogram/src/runtime-global.ts:69](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-miniprogram/src/runtime-global.ts#L69)

解析宿主的真实全局对象：`host.runtimeGlobal` 优先，否则用环境里的 `globalThis`。

## Parameters

| Parameter | Type                                                                           | Description |
| --------- | ------------------------------------------------------------------------------ | ----------- |
| `host`    | [`MiniProgramHost`](/api/rx-adapter-miniprogram/interfaces/MiniProgramHost.md) | 小程序宿主  |

## Returns

_typeof_ `globalThis`

运行时补丁写入、能力预检读取的全局对象

## Throws

两者都不是当前 realm 的全局对象时抛错，不降级
