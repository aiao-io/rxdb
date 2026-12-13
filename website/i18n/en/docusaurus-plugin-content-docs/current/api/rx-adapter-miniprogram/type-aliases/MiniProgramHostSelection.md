# MiniProgramHostSelection

```ts
type MiniProgramHostSelection =
  Pick<WaSqliteMiniProgramOptions, 'wechat' | 'host'> | Pick<WaSqliteMiniProgramHostOptions, 'wechat' | 'host'>;
```

Defined in: [packages/rx-adapter-miniprogram/src/mini-program.interface.ts:148](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-miniprogram/src/mini-program.interface.ts#L148)

宿主注入方式：微信便利形状 `wechat`，或平台无关的 `host`，二者恰好其一。
