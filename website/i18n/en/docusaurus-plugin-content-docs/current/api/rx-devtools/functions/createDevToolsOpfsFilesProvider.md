# createDevToolsOpfsFilesProvider()

```ts
function createDevToolsOpfsFilesProvider(ports): DevToolsOpfsFilesProvider;
```

Defined in: [packages/rx-devtools/src/browser/opfs-files-provider.ts:198](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/browser/opfs-files-provider.ts#L198)

建一个浏览器 OPFS 的 `files` provider。

## Parameters

| Parameter | Type                                                                                              | Description                                 |
| --------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `ports`   | [`DevToolsOpfsFilesProviderPorts`](/api/rx-devtools/interfaces/DevToolsOpfsFilesProviderPorts.md) | OPFS 根入口、传输上限与可选的页面保存路径。 |

## Returns

[`DevToolsOpfsFilesProvider`](/api/rx-devtools/interfaces/DevToolsOpfsFilesProvider.md)

可直接装进 `DevToolsProviderRegistry` 的 provider。
