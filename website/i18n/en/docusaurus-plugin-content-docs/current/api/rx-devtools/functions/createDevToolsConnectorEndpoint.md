# createDevToolsConnectorEndpoint()

```ts
function createDevToolsConnectorEndpoint(ports): DevToolsConnectorEndpoint;
```

Defined in: [packages/rx-devtools/src/v2/endpoint.ts:840](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/v2/endpoint.ts#L840)

创建 connector 侧 v2 端点。

## Parameters

| Parameter | Type                                                                                              | Description                                |
| --------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| `ports`   | [`DevToolsConnectorEndpointPorts`](/api/rx-devtools/interfaces/DevToolsConnectorEndpointPorts.md) | 收发、时钟、本地授权配置与 provider 接缝。 |

## Returns

[`DevToolsConnectorEndpoint`](/api/rx-devtools/interfaces/DevToolsConnectorEndpoint.md)

一个 [DevToolsConnectorEndpoint](/api/rx-devtools/interfaces/DevToolsConnectorEndpoint.md)。
