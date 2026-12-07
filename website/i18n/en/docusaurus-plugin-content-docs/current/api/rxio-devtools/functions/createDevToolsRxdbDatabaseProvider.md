# createDevToolsRxdbDatabaseProvider()

```ts
function createDevToolsRxdbDatabaseProvider(ports): DevToolsRxdbDatabaseProvider;
```

Defined in: [rxio/database-provider.ts:164](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio/database-provider.ts#L164)

建一个 RxDB `database` provider。

## Parameters

| Parameter | Type                                                                                                      | Description                                                  |
| --------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `ports`   | [`DevToolsRxdbDatabaseProviderPorts`](/api/rxio-devtools/interfaces/DevToolsRxdbDatabaseProviderPorts.md) | RxDB 实例入口、元数据读取函数、显示用 runtime 与事件推送口。 |

## Returns

[`DevToolsRxdbDatabaseProvider`](/api/rxio-devtools/interfaces/DevToolsRxdbDatabaseProvider.md)

可直接装进 `DevToolsProviderRegistry` 的 provider。
