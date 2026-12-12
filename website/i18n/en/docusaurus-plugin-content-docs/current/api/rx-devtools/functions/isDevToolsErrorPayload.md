# isDevToolsErrorPayload()

```ts
function isDevToolsErrorPayload(value): value is DevToolsErrorPayload;
```

Defined in: [rx-devtools/src/v2/errors.ts:161](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/v2/errors.ts#L161)

判断值是否为合法的对外错误 envelope。

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `value`   | `unknown` | 待检查值。  |

## Returns

`value is DevToolsErrorPayload`

exact-key 且各字段合规时为 `true`。
