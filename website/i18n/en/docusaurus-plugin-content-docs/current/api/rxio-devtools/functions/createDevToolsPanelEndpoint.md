# createDevToolsPanelEndpoint()

```ts
function createDevToolsPanelEndpoint(ports): DevToolsPanelEndpoint;
```

Defined in: [v2/panel-endpoint.ts:904](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/panel-endpoint.ts#L904)

创建 panel 侧数据面客户端。

## Parameters

| Parameter | Type                                                                                        | Description      |
| --------- | ------------------------------------------------------------------------------------------- | ---------------- |
| `ports`   | [`DevToolsPanelEndpointPorts`](/api/rxio-devtools/interfaces/DevToolsPanelEndpointPorts.md) | 收发回调与时钟。 |

## Returns

[`DevToolsPanelEndpoint`](/api/rxio-devtools/interfaces/DevToolsPanelEndpoint.md)

平台无关的数据面客户端。

## Remarks

一个实例只服务一次 transport connection；重连必须重新创建（理由同协商机：
v1 facade 是终态，而终态的边界正是连接本身）。
