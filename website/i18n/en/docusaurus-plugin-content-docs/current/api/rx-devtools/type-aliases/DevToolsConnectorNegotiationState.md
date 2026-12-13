# DevToolsConnectorNegotiationState

```ts
type DevToolsConnectorNegotiationState = 'idle' | 'announced' | 'offered' | 'v2';
```

Defined in: [packages/rx-devtools/src/v2/negotiation-connector.ts:42](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/v2/negotiation-connector.ts#L42)

connector 协商机的状态。

## Remarks

`announced` 已发出 eager legacy 握手；`offered` 已回应至少一条 HELLO、等待 ACK；
`v2` 已收到回显本端 session 的 ACK。
