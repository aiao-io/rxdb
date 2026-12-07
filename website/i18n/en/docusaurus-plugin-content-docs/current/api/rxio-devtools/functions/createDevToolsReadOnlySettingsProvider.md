# createDevToolsReadOnlySettingsProvider()

```ts
function createDevToolsReadOnlySettingsProvider(descriptor): DevToolsProvider;
```

Defined in: [provider/read-only-settings.ts:30](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/provider/read-only-settings.ts#L30)

用给定 descriptor 建一个只读 `settings` provider。

## Parameters

| Parameter    | Type                                                                                        | Description                                                |
| ------------ | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `descriptor` | [`DevToolsProviderDescriptor`](/api/rxio-devtools/interfaces/DevToolsProviderDescriptor.md) | 该端的 settings descriptor；`operations` 只应含 `export`。 |

## Returns

[`DevToolsProvider`](/api/rxio-devtools/interfaces/DevToolsProvider.md)

对 `export` 恒回 `export_unsupported`、对其余操作回 `provider_unsupported` 的 provider。
