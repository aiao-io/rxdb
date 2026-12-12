# rxDBPluginReplay

```ts
const rxDBPluginReplay: Plugin<RxDBReplayOptions>;
```

Defined in: [rx-plugin-replay/src/plugin.ts:103](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-replay/src/plugin.ts#L103)

录制回放插件工厂：`rxdb.use(rxDBPluginReplay, { createRecordingDb })`。

## Remarks

同一个库重复 `use()` 返回已装的那个实例（不比较选项）。选项非法时同步抛，插件不登记、`rxdb.replay` 不挂。
