# isDevToolsErrorPayload()

```ts
function isDevToolsErrorPayload(value): value is DevToolsErrorPayload;
```

Defined in: [packages/rx-devtools/src/v2/errors.ts:161](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/v2/errors.ts#L161)

判断值是否为合法的对外错误 envelope。

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `value`   | `unknown` | 待检查值。  |

## Returns

`value is DevToolsErrorPayload`

exact-key 且各字段合规时为 `true`。
