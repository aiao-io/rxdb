# createDevToolsBrowserSettingsProvider()

```ts
function createDevToolsBrowserSettingsProvider(): DevToolsProvider;
```

Defined in: [browser/settings-provider.ts:38](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/browser/settings-provider.ts#L38)

建一个浏览器 `settings` provider。

## Returns

[`DevToolsProvider`](/api/rxio-devtools/interfaces/DevToolsProvider.md)

对 `export` 恒回 `export_unsupported`、对其余操作回 `provider_unsupported` 的 provider。
