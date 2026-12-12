# MessageType

```ts
type MessageType = 
  | "HANDSHAKE"
  | "HANDSHAKE_ACK"
  | "EVENT"
  | "DISCONNECT"
  | "DISCONNECT_RXDB"
  | "DISCONNECT_RX_RESULT"
  | "CLEAR"
  | "PING"
  | "INSPECT_DB"
  | "DB_INFO"
  | "DB_MODEL_INFO"
  | "QUERY_ENTITY"
  | "ENTITY_DATA"
  | "GET_BRANCHES"
  | "BRANCHES"
  | "SWITCH_BRANCH"
  | "CREATE_BRANCH"
  | "DELETE_BRANCH";
```

Defined in: [rx-devtools/src/types.ts:16](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-devtools/src/types.ts#L16)

AiaoRX DevTools 消息类型。
