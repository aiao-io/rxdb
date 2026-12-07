# rxDBPluginReplay

```ts
const rxDBPluginReplay: Plugin<RxDBReplayOptions>;
```

Defined in: [rxio-plugin-replay/src/plugin.ts:103](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-replay/src/plugin.ts#L103)

录制回放插件工厂：`rxdb.use(rxDBPluginReplay, { createRecordingDb })`。

## Remarks

同一个库重复 `use()` 返回已装的那个实例（不比较选项）。选项非法时同步抛，插件不登记、`rxdb.replay` 不挂。
