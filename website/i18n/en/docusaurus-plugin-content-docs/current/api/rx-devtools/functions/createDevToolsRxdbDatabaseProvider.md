# createDevToolsRxdbDatabaseProvider()

```ts
function createDevToolsRxdbDatabaseProvider(ports): DevToolsRxdbDatabaseProvider;
```

Defined in: [rx-devtools/src/rx/database-provider.ts:164](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/rx/database-provider.ts#L164)

建一个 RxDB `database` provider。

## Parameters

| Parameter | Type                                                                                                    | Description                                                  |
| --------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `ports`   | [`DevToolsRxdbDatabaseProviderPorts`](/api/rx-devtools/interfaces/DevToolsRxdbDatabaseProviderPorts.md) | RxDB 实例入口、元数据读取函数、显示用 runtime 与事件推送口。 |

## Returns

[`DevToolsRxdbDatabaseProvider`](/api/rx-devtools/interfaces/DevToolsRxdbDatabaseProvider.md)

可直接装进 `DevToolsProviderRegistry` 的 provider。
