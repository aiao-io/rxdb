# createDevToolsReadOnlySettingsProvider()

```ts
function createDevToolsReadOnlySettingsProvider(descriptor): DevToolsProvider;
```

Defined in: [provider/read-only-settings.ts:30](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/provider/read-only-settings.ts#L30)

用给定 descriptor 建一个只读 `settings` provider。

## Parameters

| Parameter    | Type                                                                                        | Description                                                |
| ------------ | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `descriptor` | [`DevToolsProviderDescriptor`](/api/rxio-devtools/interfaces/DevToolsProviderDescriptor.md) | 该端的 settings descriptor；`operations` 只应含 `export`。 |

## Returns

[`DevToolsProvider`](/api/rxio-devtools/interfaces/DevToolsProvider.md)

对 `export` 恒回 `export_unsupported`、对其余操作回 `provider_unsupported` 的 provider。
