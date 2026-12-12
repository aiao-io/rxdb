# MessageType

```ts
type MessageType =
  | 'HANDSHAKE'
  | 'HANDSHAKE_ACK'
  | 'EVENT'
  | 'DISCONNECT'
  | 'DISCONNECT_RXDB'
  | 'DISCONNECT_RX_RESULT'
  | 'CLEAR'
  | 'PING'
  | 'INSPECT_DB'
  | 'DB_INFO'
  | 'DB_MODEL_INFO'
  | 'QUERY_ENTITY'
  | 'ENTITY_DATA'
  | 'GET_BRANCHES'
  | 'BRANCHES'
  | 'SWITCH_BRANCH'
  | 'CREATE_BRANCH'
  | 'DELETE_BRANCH';
```

Defined in: [types.ts:16](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/types.ts#L16)

AiaoRX DevTools 消息类型。
