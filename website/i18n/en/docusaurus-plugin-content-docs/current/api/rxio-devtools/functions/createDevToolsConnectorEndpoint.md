# createDevToolsConnectorEndpoint()

```ts
function createDevToolsConnectorEndpoint(ports): DevToolsConnectorEndpoint;
```

Defined in: [v2/endpoint.ts:840](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/endpoint.ts#L840)

创建 connector 侧 v2 端点。

## Parameters

| Parameter | Type                                                                                                | Description                                |
| --------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| `ports`   | [`DevToolsConnectorEndpointPorts`](/api/rxio-devtools/interfaces/DevToolsConnectorEndpointPorts.md) | 收发、时钟、本地授权配置与 provider 接缝。 |

## Returns

[`DevToolsConnectorEndpoint`](/api/rxio-devtools/interfaces/DevToolsConnectorEndpoint.md)

一个 [DevToolsConnectorEndpoint](/api/rxio-devtools/interfaces/DevToolsConnectorEndpoint.md)。
