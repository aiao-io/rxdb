# createDevToolsRxdbDatabaseProvider()

```ts
function createDevToolsRxdbDatabaseProvider(ports): DevToolsRxdbDatabaseProvider;
```

Defined in: [rx-devtools/src/rx/database-provider.ts:164](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-devtools/src/rx/database-provider.ts#L164)

建一个 RxDB `database` provider。

## Parameters

| Parameter | Type                                                                                                    | Description                                                  |
| --------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `ports`   | [`DevToolsRxdbDatabaseProviderPorts`](/api/rx-devtools/interfaces/DevToolsRxdbDatabaseProviderPorts.md) | RxDB 实例入口、元数据读取函数、显示用 runtime 与事件推送口。 |

## Returns

[`DevToolsRxdbDatabaseProvider`](/api/rx-devtools/interfaces/DevToolsRxdbDatabaseProvider.md)

可直接装进 `DevToolsProviderRegistry` 的 provider。
