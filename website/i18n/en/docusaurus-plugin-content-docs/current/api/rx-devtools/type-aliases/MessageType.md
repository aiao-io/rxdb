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

Defined in: [rx-devtools/src/types.ts:16](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/types.ts#L16)

AiaoRX DevTools 消息类型。
