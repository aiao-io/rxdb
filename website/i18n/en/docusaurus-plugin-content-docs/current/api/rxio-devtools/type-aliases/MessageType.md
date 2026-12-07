# MessageType

```ts
type MessageType =
  | 'HANDSHAKE'
  | 'HANDSHAKE_ACK'
  | 'EVENT'
  | 'DISCONNECT'
  | 'DISCONNECT_RXDB'
  | 'DISCONNECT_RXIO_RESULT'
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

Defined in: [types.ts:16](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/types.ts#L16)

rxio DevTools 消息类型。
