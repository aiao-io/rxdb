# AnyDevToolsMessage

```ts
type AnyDevToolsMessage =
  | HandshakeMessage
  | HandshakeAckMessage
  | EventMessage
  | DisconnectMessage
  | DisconnectRxdbMessage
  | DisconnectRxdbResultMessage
  | ClearMessage
  | PingMessage
  | InspectDbMessage
  | DbInfoMessage
  | DbModelInfoMessage
  | QueryEntityMessage
  | EntityDataMessage
  | GetBranchesMessage
  | BranchesMessage
  | SwitchBranchMessage
  | CreateBranchMessage
  | DeleteBranchMessage;
```

Defined in: [types.ts:404](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/types.ts#L404)

所有合法 RxDB DevTools 消息。
