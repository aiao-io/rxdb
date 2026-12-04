# DEVTOOLS_CONTROL_PLANE_ERROR_CODES

```ts
const DEVTOOLS_CONTROL_PLANE_ERROR_CODES: readonly [
  'protocol_unsupported',
  'invalid_message',
  'invalid_identifier',
  'session_invalid',
  'session_closed',
  'session_budget_exhausted',
  'request_limit_exceeded',
  'transfer_limit_exceeded',
  'request_timeout',
  'transfer_timeout',
  'request_duplicate',
  'transfer_duplicate'
];
```

Defined in: [v2/errors.ts:21](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/errors.ts#L21)

控制面错误码（恰好 12 个）。

## Remarks

顺序与 US-904 阶段 B「控制面错误」一节一致，便于逐条比对。
