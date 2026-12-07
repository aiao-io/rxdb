# DesktopSqliteClientOptions

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-sqlite-client.d.ts:54](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-sqlite-client.d.ts#L54)

[DesktopSqliteClient.connect](/api/rxio-adapter-electron/classes/DesktopSqliteClient.md#connect) 的可选行为参数。

## Properties

### batchTimeout? \{#batchtimeout\}

```ts
readonly batchTimeout?: number;
```

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-sqlite-client.d.ts:61](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-sqlite-client.d.ts#L61)

变更事件的防抖窗口（毫秒），省略时用 host 的默认值 `DEFAULT_BATCH_TIMEOUT`。

#### Remarks

与 wasm 客户端的同名选项同义，只是批处理发生在 host 侧——合并在事件跨进程之前完成。
