# isDevToolsMessage()

```ts
function isDevToolsMessage(data): data is AnyDevToolsMessage;
```

Defined in: [rx-devtools/src/types.ts:644](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-devtools/src/types.ts#L644)

严格校验消息 envelope、方向、已知类型和命令 payload。

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `data`    | `unknown` |

## Returns

`data is AnyDevToolsMessage`
