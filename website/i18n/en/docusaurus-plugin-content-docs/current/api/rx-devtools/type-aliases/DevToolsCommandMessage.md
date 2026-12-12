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

Defined in: [rx-devtools/src/types.ts:425](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-devtools/src/types.ts#L425)

所有允许进入页面命令处理器的消息。
