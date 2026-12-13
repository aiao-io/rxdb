# createDevToolsAiaoRxDatabaseProvider()

```ts
function createDevToolsAiaoRxDatabaseProvider(ports): DevToolsAiaoRxDatabaseProvider;
```

Defined in: [packages/rx-devtools/src/rx/database-provider.ts:164](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/rx/database-provider.ts#L164)

建一个 AiaoRx `database` provider。

## Parameters

| Parameter | Type                                                                                                        | Description                                                    |
| --------- | ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `ports`   | [`DevToolsAiaoRxDatabaseProviderPorts`](/api/rx-devtools/interfaces/DevToolsAiaoRxDatabaseProviderPorts.md) | AiaoRx 实例入口、元数据读取函数、显示用 runtime 与事件推送口。 |

## Returns

[`DevToolsAiaoRxDatabaseProvider`](/api/rx-devtools/interfaces/DevToolsAiaoRxDatabaseProvider.md)

可直接装进 `DevToolsProviderRegistry` 的 provider。
