# createDevToolsDesktopSettingsProvider()

```ts
function createDevToolsDesktopSettingsProvider(runtime): DevToolsProvider;
```

Defined in: [native/settings-provider.ts:50](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/native/settings-provider.ts#L50)

建一个桌面 `settings` provider。

## Parameters

| Parameter | Type                                     | Description                                |
| --------- | ---------------------------------------- | ------------------------------------------ |
| `runtime` | `"browser"` \| `"electron"` \| `"tauri"` | 显示用的宿主来源（`electron` / `tauri`）。 |

## Returns

[`DevToolsProvider`](/api/rxio-devtools/interfaces/DevToolsProvider.md)

对 `export` 恒回 `export_unsupported`、对其余操作回 `provider_unsupported` 的 provider。
