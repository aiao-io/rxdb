# createDouyinMiniProgramHost()

```ts
function createDouyinMiniProgramHost(tt, options?): MiniProgramHost;
```

Defined in: [rxio-adapter-miniprogram/src/hosts/douyin.ts:47](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-miniprogram/src/hosts/douyin.ts#L47)

把抖音全局 `tt` 适配成 [MiniProgramHost](/api/rxio-adapter-miniprogram/interfaces/MiniProgramHost.md)。

分块存储布局（64 KiB）与代码包根的绝对 wasm 路径固定声明，取值依据见 US-211 实验 v9 报告；
用户目录走 `tt.getEnvInfoSync()` 而不是已弃用的 `tt.env`；`tt` 字段缺失时对应 getter 返回 `undefined`，
交给运行时预检列出缺失项，`getEnvInfoSync` 的平台原生异常不吞。

## Parameters

| Parameter  | Type                                                                                                       | Description        |
| ---------- | ---------------------------------------------------------------------------------------------------------- | ------------------ |
| `tt`       | [`MiniProgramDouyinApi`](/api/rxio-adapter-miniprogram/interfaces/MiniProgramDouyinApi.md)                 | 抖音全局 `tt`      |
| `options?` | [`DouyinMiniProgramHostOptions`](/api/rxio-adapter-miniprogram/interfaces/DouyinMiniProgramHostOptions.md) | 可选的真实全局对象 |

## Returns

[`MiniProgramHost`](/api/rxio-adapter-miniprogram/interfaces/MiniProgramHost.md)
