# createDevToolsOpfsFilesProvider()

```ts
function createDevToolsOpfsFilesProvider(ports): DevToolsOpfsFilesProvider;
```

Defined in: [rx-devtools/src/browser/opfs-files-provider.ts:198](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/browser/opfs-files-provider.ts#L198)

建一个浏览器 OPFS 的 `files` provider。

## Parameters

| Parameter | Type                                                                                              | Description                                 |
| --------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `ports`   | [`DevToolsOpfsFilesProviderPorts`](/api/rx-devtools/interfaces/DevToolsOpfsFilesProviderPorts.md) | OPFS 根入口、传输上限与可选的页面保存路径。 |

## Returns

[`DevToolsOpfsFilesProvider`](/api/rx-devtools/interfaces/DevToolsOpfsFilesProvider.md)

可直接装进 `DevToolsProviderRegistry` 的 provider。
