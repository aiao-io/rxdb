# isDevToolsMessage()

```ts
function isDevToolsMessage(data): data is AnyDevToolsMessage;
```

Defined in: [types.ts:644](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/types.ts#L644)

严格校验消息 envelope、方向、已知类型和命令 payload。

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `data`    | `unknown` |

## Returns

`data is AnyDevToolsMessage`
