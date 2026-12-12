# DevToolsConnectorNegotiationMessage

```ts
type DevToolsConnectorNegotiationMessage = 
  | DevToolsV2Message
  | AnyDevToolsMessage;
```

Defined in: [rx-devtools/src/v2/negotiation-connector.ts:45](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-devtools/src/v2/negotiation-connector.ts#L45)

connector 协商机会发出的消息：eager legacy 握手，或 v2 帧。
