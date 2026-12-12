# isDevToolsV2Message()

```ts
function isDevToolsV2Message(value): value is DevToolsV2Message;
```

Defined in: [rx-devtools/src/v2/wire.ts:395](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/v2/wire.ts#L395)

严内层 guard：判断值是否为一条完全合法的 v2 消息。

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `value`   | `unknown` | 待检查值。  |

## Returns

`value is DevToolsV2Message`

外壳、session 一致性与 payload 全部通过时为 `true`。
