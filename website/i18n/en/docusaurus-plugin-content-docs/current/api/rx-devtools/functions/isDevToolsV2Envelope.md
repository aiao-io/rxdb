# isDevToolsV2Envelope()

```ts
function isDevToolsV2Envelope(value): value is DevToolsV2EnvelopeShape;
```

Defined in: [v2/wire.ts:379](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/v2/wire.ts#L379)

宽外层 guard：判断值是否为一条 v2 消息的外壳，**不校验 payload**。

## Parameters

| Parameter | Type      | Description                                     |
| --------- | --------- | ----------------------------------------------- |
| `value`   | `unknown` | 待检查值，通常来自 `postMessage` / Port / IPC。 |

## Returns

`value is DevToolsV2EnvelopeShape`

外壳合法时为 `true`。
