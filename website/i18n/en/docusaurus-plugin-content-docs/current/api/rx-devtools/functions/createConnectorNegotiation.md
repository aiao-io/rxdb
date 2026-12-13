# createConnectorNegotiation()

```ts
function createConnectorNegotiation(ports): DevToolsConnectorNegotiation;
```

Defined in: [packages/rx-devtools/src/v2/negotiation-connector.ts:254](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/v2/negotiation-connector.ts#L254)

创建 connector 侧协商机。

## Parameters

| Parameter | Type                                                                                                    | Description                                        |
| --------- | ------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `ports`   | [`DevToolsConnectorNegotiationPorts`](/api/rx-devtools/interfaces/DevToolsConnectorNegotiationPorts.md) | 收发回调、时钟、本地可信配置与 eager legacy 握手。 |

## Returns

[`DevToolsConnectorNegotiation`](/api/rx-devtools/interfaces/DevToolsConnectorNegotiation.md)

平台无关的协商机。

## Remarks

一个实例只服务一次 transport connection：session 身份随实例铸造，重连必须重新创建。

## Throws

TypeError 当 `supportedVersions` 不是合法版本表时。
