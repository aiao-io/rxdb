# createDevToolsRxdbDatabaseProvider()

```ts
function createDevToolsRxdbDatabaseProvider(ports): DevToolsRxdbDatabaseProvider;
```

Defined in: [rxio/database-provider.ts:164](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio/database-provider.ts#L164)

建一个 RxDB `database` provider。

## Parameters

| Parameter | Type                                                                                                      | Description                                                  |
| --------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `ports`   | [`DevToolsRxdbDatabaseProviderPorts`](/api/rxio-devtools/interfaces/DevToolsRxdbDatabaseProviderPorts.md) | RxDB 实例入口、元数据读取函数、显示用 runtime 与事件推送口。 |

## Returns

[`DevToolsRxdbDatabaseProvider`](/api/rxio-devtools/interfaces/DevToolsRxdbDatabaseProvider.md)

可直接装进 `DevToolsProviderRegistry` 的 provider。
