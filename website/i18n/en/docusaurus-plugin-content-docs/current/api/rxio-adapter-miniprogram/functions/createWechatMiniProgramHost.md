# createWechatMiniProgramHost()

```ts
function createWechatMiniProgramHost(wechat): MiniProgramHost;
```

Defined in: [rxio-adapter-miniprogram/src/host.ts:161](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-miniprogram/src/host.ts#L161)

把微信全局 `wx` 适配成 [MiniProgramHost](/api/rxio-adapter-miniprogram/interfaces/MiniProgramHost.md)。

能力名与报错文案和 US-209 的微信路径逐字一致。`wx` 字段缺失时对应 getter 返回
`undefined`，交给运行时预检列出缺失项，而不是在这里抛 `TypeError`。

## Parameters

| Parameter | Type                                                                                       |
| --------- | ------------------------------------------------------------------------------------------ |
| `wechat`  | [`MiniProgramWechatApi`](/api/rxio-adapter-miniprogram/interfaces/MiniProgramWechatApi.md) |

## Returns

[`MiniProgramHost`](/api/rxio-adapter-miniprogram/interfaces/MiniProgramHost.md)
