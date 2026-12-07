# createDevToolsNativeFilesProvider()

```ts
function createDevToolsNativeFilesProvider(ports): DevToolsNativeFilesProvider;
```

Defined in: [native/native-files-provider.ts:181](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/native/native-files-provider.ts#L181)

建一个原生文件后端的 `files` provider。

## Parameters

| Parameter | Type                                                                                                    | Description                                          |
| --------- | ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `ports`   | [`DevToolsNativeFilesProviderPorts`](/api/rxio-devtools/interfaces/DevToolsNativeFilesProviderPorts.md) | 宿主文件能力、真实传输上限与（可选的）诊断快照端口。 |

## Returns

[`DevToolsNativeFilesProvider`](/api/rxio-devtools/interfaces/DevToolsNativeFilesProvider.md)

可直接装进 `DevToolsProviderRegistry` 的 provider。
