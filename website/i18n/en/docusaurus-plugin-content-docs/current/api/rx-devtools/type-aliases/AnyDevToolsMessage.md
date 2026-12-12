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

Defined in: [rx-devtools/src/types.ts:404](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/types.ts#L404)

所有合法 AiaoRX DevTools 消息。
