# DevToolsConnectorNegotiationState

```ts
type DevToolsConnectorNegotiationState = 'idle' | 'announced' | 'offered' | 'v2';
```

Defined in: [v2/negotiation-connector.ts:42](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/v2/negotiation-connector.ts#L42)

connector 协商机的状态。

## Remarks

`announced` 已发出 eager legacy 握手；`offered` 已回应至少一条 HELLO、等待 ACK；
`v2` 已收到回显本端 session 的 ACK。
