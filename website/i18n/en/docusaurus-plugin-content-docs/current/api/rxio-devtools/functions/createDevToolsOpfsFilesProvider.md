# createDevToolsOpfsFilesProvider()

```ts
function createDevToolsOpfsFilesProvider(ports): DevToolsOpfsFilesProvider;
```

Defined in: [browser/opfs-files-provider.ts:198](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/browser/opfs-files-provider.ts#L198)

建一个浏览器 OPFS 的 `files` provider。

## Parameters

| Parameter | Type                                                                                                | Description                                 |
| --------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `ports`   | [`DevToolsOpfsFilesProviderPorts`](/api/rxio-devtools/interfaces/DevToolsOpfsFilesProviderPorts.md) | OPFS 根入口、传输上限与可选的页面保存路径。 |

## Returns

[`DevToolsOpfsFilesProvider`](/api/rxio-devtools/interfaces/DevToolsOpfsFilesProvider.md)

可直接装进 `DevToolsProviderRegistry` 的 provider。
