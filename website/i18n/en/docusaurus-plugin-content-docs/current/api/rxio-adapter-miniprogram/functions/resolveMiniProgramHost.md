# resolveMiniProgramHost()

```ts
function resolveMiniProgramHost(options): MiniProgramHost;
```

Defined in: [rxio-adapter-miniprogram/src/host.ts:181](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-miniprogram/src/host.ts#L181)

从 `{ wechat }` 或 `{ host }` 解析出唯一的宿主，并校验平台 id。

两者都给或都不给都直接拒绝：挑一个用等于把配置错误藏起来。

## Parameters

| Parameter | Type                                                                                                 |
| --------- | ---------------------------------------------------------------------------------------------------- |
| `options` | [`MiniProgramHostSelection`](/api/rxio-adapter-miniprogram/type-aliases/MiniProgramHostSelection.md) |

## Returns

[`MiniProgramHost`](/api/rxio-adapter-miniprogram/interfaces/MiniProgramHost.md)
