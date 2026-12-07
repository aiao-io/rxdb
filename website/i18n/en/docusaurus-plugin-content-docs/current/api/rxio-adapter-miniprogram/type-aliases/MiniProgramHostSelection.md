# MiniProgramHostSelection

```ts
type MiniProgramHostSelection =
  Pick<WaSqliteMiniProgramOptions, 'wechat' | 'host'> | Pick<WaSqliteMiniProgramHostOptions, 'wechat' | 'host'>;
```

Defined in: [rxio-adapter-miniprogram/src/mini-program.interface.ts:148](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-miniprogram/src/mini-program.interface.ts#L148)

宿主注入方式：微信便利形状 `wechat`，或平台无关的 `host`，二者恰好其一。
