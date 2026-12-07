# isDevToolsCommandMessage()

```ts
function isDevToolsCommandMessage(message): message is DevToolsCommandMessage;
```

Defined in: [types.ts:697](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/types.ts#L697)

判断合法消息是否为允许进入页面处理器的命令。

## Parameters

| Parameter | Type                                                                          |
| --------- | ----------------------------------------------------------------------------- |
| `message` | [`AnyDevToolsMessage`](/api/rxio-devtools/type-aliases/AnyDevToolsMessage.md) |

## Returns

`message is DevToolsCommandMessage`

## Remarks

**这不是权限检查。** `direction` 只是发送方自述的字段，同源脚本可以随便填。
真正的权限边界是 [DevToolsCapability](/api/rxio-devtools/type-aliases/DevToolsCapability.md)。
