# createConnectorNegotiation()

```ts
function createConnectorNegotiation(ports): DevToolsConnectorNegotiation;
```

Defined in: [v2/negotiation-connector.ts:254](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/v2/negotiation-connector.ts#L254)

创建 connector 侧协商机。

## Parameters

| Parameter | Type                                                                                                      | Description                                        |
| --------- | --------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `ports`   | [`DevToolsConnectorNegotiationPorts`](/api/rxio-devtools/interfaces/DevToolsConnectorNegotiationPorts.md) | 收发回调、时钟、本地可信配置与 eager legacy 握手。 |

## Returns

[`DevToolsConnectorNegotiation`](/api/rxio-devtools/interfaces/DevToolsConnectorNegotiation.md)

平台无关的协商机。

## Remarks

一个实例只服务一次 transport connection：session 身份随实例铸造，重连必须重新创建。

## Throws

TypeError 当 `supportedVersions` 不是合法版本表时。
