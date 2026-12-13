# aiaoRxPluginReplay

```ts
const aiaoRxPluginReplay: Plugin<AiaoRxReplayOptions>;
```

Defined in: [packages/rx-plugin-replay/src/plugin.ts:103](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-replay/src/plugin.ts#L103)

录制回放插件工厂：`rx.use(aiaoRxPluginReplay, { createRecordingDb })`。

## Remarks

同一个库重复 `use()` 返回已装的那个实例（不比较选项）。选项非法时同步抛，插件不登记、`rx.replay` 不挂。
