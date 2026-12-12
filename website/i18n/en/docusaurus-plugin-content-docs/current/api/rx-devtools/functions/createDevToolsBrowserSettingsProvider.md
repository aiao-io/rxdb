# createDevToolsBrowserSettingsProvider()

```ts
function createDevToolsBrowserSettingsProvider(): DevToolsProvider;
```

Defined in: [rx-devtools/src/browser/settings-provider.ts:38](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/browser/settings-provider.ts#L38)

建一个浏览器 `settings` provider。

## Returns

[`DevToolsProvider`](/api/rx-devtools/interfaces/DevToolsProvider.md)

对 `export` 恒回 `export_unsupported`、对其余操作回 `provider_unsupported` 的 provider。
