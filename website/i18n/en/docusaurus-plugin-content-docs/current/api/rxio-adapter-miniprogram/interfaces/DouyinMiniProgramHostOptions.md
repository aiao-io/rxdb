# DouyinMiniProgramHostOptions

Defined in: [rxio-adapter-miniprogram/src/hosts/douyin.ts:27](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-miniprogram/src/hosts/douyin.ts#L27)

[createDouyinMiniProgramHost](/api/rxio-adapter-miniprogram/functions/createDouyinMiniProgramHost.md) 的可选参数。

## Properties

### runtimeGlobal? \{#runtimeglobal\}

```ts
readonly runtimeGlobal?: typeof globalThis;
```

Defined in: [rxio-adapter-miniprogram/src/hosts/douyin.ts:34](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-miniprogram/src/hosts/douyin.ts#L34)

真实全局对象，见 [MiniProgramHost.runtimeGlobal](/api/rxio-adapter-miniprogram/interfaces/MiniProgramHost.md#runtimeglobal)。

抖音页面模块里 `globalThis` 是 `undefined`，要在非严格代码里用 `(function () { return this; })()` 取到后传进来；
环境的 `globalThis` 本来就可用时不传。
