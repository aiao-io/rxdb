# DevToolsConnectorNegotiationState

```ts
type DevToolsConnectorNegotiationState = 'idle' | 'announced' | 'offered' | 'v2';
```

Defined in: [v2/negotiation-connector.ts:42](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/negotiation-connector.ts#L42)

connector 协商机的状态。

## Remarks

`announced` 已发出 eager legacy 握手；`offered` 已回应至少一条 HELLO、等待 ACK；
`v2` 已收到回显本端 session 的 ACK。
