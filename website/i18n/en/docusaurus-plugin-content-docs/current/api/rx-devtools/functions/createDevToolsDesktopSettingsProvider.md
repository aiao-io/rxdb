# createDevToolsDesktopSettingsProvider()

```ts
function createDevToolsDesktopSettingsProvider(runtime): DevToolsProvider;
```

Defined in: [packages/rx-devtools/src/native/settings-provider.ts:50](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/native/settings-provider.ts#L50)

建一个桌面 `settings` provider。

## Parameters

| Parameter | Type                                     | Description                                |
| --------- | ---------------------------------------- | ------------------------------------------ |
| `runtime` | `"browser"` \| `"electron"` \| `"tauri"` | 显示用的宿主来源（`electron` / `tauri`）。 |

## Returns

[`DevToolsProvider`](/api/rx-devtools/interfaces/DevToolsProvider.md)

对 `export` 恒回 `export_unsupported`、对其余操作回 `provider_unsupported` 的 provider。
