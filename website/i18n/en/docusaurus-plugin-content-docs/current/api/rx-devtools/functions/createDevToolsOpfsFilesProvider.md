# createDevToolsOpfsFilesProvider()

```ts
function createDevToolsOpfsFilesProvider(ports): DevToolsOpfsFilesProvider;
```

Defined in: [browser/opfs-files-provider.ts:198](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/browser/opfs-files-provider.ts#L198)

建一个浏览器 OPFS 的 `files` provider。

## Parameters

| Parameter | Type                                                                                              | Description                                 |
| --------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `ports`   | [`DevToolsOpfsFilesProviderPorts`](/api/rx-devtools/interfaces/DevToolsOpfsFilesProviderPorts.md) | OPFS 根入口、传输上限与可选的页面保存路径。 |

## Returns

[`DevToolsOpfsFilesProvider`](/api/rx-devtools/interfaces/DevToolsOpfsFilesProvider.md)

可直接装进 `DevToolsProviderRegistry` 的 provider。
