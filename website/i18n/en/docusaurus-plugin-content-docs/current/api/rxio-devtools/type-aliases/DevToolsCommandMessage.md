# DevToolsCommandMessage

```ts
type DevToolsCommandMessage =
  | HandshakeAckMessage
  | DevToolsDisconnectMessage
  | DisconnectRxdbMessage
  | ClearMessage
  | PingMessage
  | InspectDbMessage
  | QueryEntityMessage
  | GetBranchesMessage
  | SwitchBranchMessage
  | CreateBranchMessage
  | DeleteBranchMessage;
```

Defined in: [types.ts:425](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/types.ts#L425)

所有允许进入页面命令处理器的消息。
