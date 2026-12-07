# createDevToolsDesktopSettingsProvider()

```ts
function createDevToolsDesktopSettingsProvider(runtime): DevToolsProvider;
```

Defined in: [native/settings-provider.ts:50](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/native/settings-provider.ts#L50)

建一个桌面 `settings` provider。

## Parameters

| Parameter | Type                                     | Description                                |
| --------- | ---------------------------------------- | ------------------------------------------ |
| `runtime` | `"browser"` \| `"electron"` \| `"tauri"` | 显示用的宿主来源（`electron` / `tauri`）。 |

## Returns

[`DevToolsProvider`](/api/rxio-devtools/interfaces/DevToolsProvider.md)

对 `export` 恒回 `export_unsupported`、对其余操作回 `provider_unsupported` 的 provider。
