# createDevToolsBrowserSettingsProvider()

```ts
function createDevToolsBrowserSettingsProvider(): DevToolsProvider;
```

Defined in: [browser/settings-provider.ts:38](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/browser/settings-provider.ts#L38)

建一个浏览器 `settings` provider。

## Returns

[`DevToolsProvider`](/api/rxio-devtools/interfaces/DevToolsProvider.md)

对 `export` 恒回 `export_unsupported`、对其余操作回 `provider_unsupported` 的 provider。
