# DevToolsPanelNegotiationMessage

```ts
type DevToolsPanelNegotiationMessage = 
  | DevToolsV2Message
  | HandshakeAckMessage;
```

Defined in: [rx-devtools/src/v2/negotiation-panel.ts:43](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-devtools/src/v2/negotiation-panel.ts#L43)

panel 协商机会发出的消息：v2 帧，或 v1 facade 里的 legacy ACK。
