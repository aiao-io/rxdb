# rxDBPluginReplay

```ts
const rxDBPluginReplay: Plugin<RxDBReplayOptions>;
```

Defined in: [rxio-plugin-replay/src/plugin.ts:103](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-replay/src/plugin.ts#L103)

录制回放插件工厂：`rxdb.use(rxDBPluginReplay, { createRecordingDb })`。

## Remarks

同一个库重复 `use()` 返回已装的那个实例（不比较选项）。选项非法时同步抛，插件不登记、`rxdb.replay` 不挂。
