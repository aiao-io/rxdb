# isDevToolsMessage()

```ts
function isDevToolsMessage(data): data is AnyDevToolsMessage;
```

Defined in: [rx-devtools/src/types.ts:644](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/types.ts#L644)

严格校验消息 envelope、方向、已知类型和命令 payload。

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `data`    | `unknown` |

## Returns

`data is AnyDevToolsMessage`
