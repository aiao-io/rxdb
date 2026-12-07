# createDevToolsDesktopSettingsDescriptor()

```ts
function createDevToolsDesktopSettingsDescriptor(runtime): DevToolsProviderDescriptor;
```

Defined in: [native/settings-provider.ts:33](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/native/settings-provider.ts#L33)

桌面 settings provider 的 descriptor。

## Parameters

| Parameter | Type                                     | Description                                             |
| --------- | ---------------------------------------- | ------------------------------------------------------- |
| `runtime` | `"browser"` \| `"electron"` \| `"tauri"` | 显示用的宿主来源；只进 descriptor，不参与任何行为分支。 |

## Returns

[`DevToolsProviderDescriptor`](/api/rxio-devtools/interfaces/DevToolsProviderDescriptor.md)

该宿主的 settings descriptor。
