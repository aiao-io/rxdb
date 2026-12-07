# MiniProgramHostSelection

```ts
type MiniProgramHostSelection =
  Pick<WaSqliteMiniProgramOptions, 'wechat' | 'host'> | Pick<WaSqliteMiniProgramHostOptions, 'wechat' | 'host'>;
```

Defined in: [rxio-adapter-miniprogram/src/mini-program.interface.ts:148](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-miniprogram/src/mini-program.interface.ts#L148)

宿主注入方式：微信便利形状 `wechat`，或平台无关的 `host`，二者恰好其一。
