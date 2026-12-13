# resolveMiniProgramHost()

```ts
function resolveMiniProgramHost(options): MiniProgramHost;
```

Defined in: [packages/rx-adapter-miniprogram/src/host.ts:181](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-miniprogram/src/host.ts#L181)

从 `{ wechat }` 或 `{ host }` 解析出唯一的宿主，并校验平台 id。

两者都给或都不给都直接拒绝：挑一个用等于把配置错误藏起来。

## Parameters

| Parameter | Type                                                                                               |
| --------- | -------------------------------------------------------------------------------------------------- |
| `options` | [`MiniProgramHostSelection`](/api/rx-adapter-miniprogram/type-aliases/MiniProgramHostSelection.md) |

## Returns

[`MiniProgramHost`](/api/rx-adapter-miniprogram/interfaces/MiniProgramHost.md)
