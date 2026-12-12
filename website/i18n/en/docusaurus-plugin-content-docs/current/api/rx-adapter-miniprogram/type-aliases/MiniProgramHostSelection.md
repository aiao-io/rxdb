# MiniProgramHostSelection

```ts
type MiniProgramHostSelection = 
  | Pick<WaSqliteMiniProgramOptions, "wechat" | "host">
  | Pick<WaSqliteMiniProgramHostOptions, "wechat" | "host">;
```

Defined in: [rx-adapter-miniprogram/src/mini-program.interface.ts:148](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-miniprogram/src/mini-program.interface.ts#L148)

宿主注入方式：微信便利形状 `wechat`，或平台无关的 `host`，二者恰好其一。
