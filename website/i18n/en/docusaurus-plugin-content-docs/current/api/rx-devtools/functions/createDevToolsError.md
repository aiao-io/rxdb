# createDevToolsError()

```ts
function createDevToolsError(code, options?): DevToolsErrorPayload;
```

Defined in: [rx-devtools/src/v2/errors.ts:146](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/v2/errors.ts#L146)

创建对外错误 envelope。

## Parameters

| Parameter  | Type                                                                          | Description                         |
| ---------- | ----------------------------------------------------------------------------- | ----------------------------------- |
| `code`     | [`DevToolsErrorCode`](/api/rx-devtools/type-aliases/DevToolsErrorCode.md)     | 穷举联合中的错误码。                |
| `options?` | [`DevToolsErrorOptions`](/api/rx-devtools/interfaces/DevToolsErrorOptions.md) | 可选的 `retryable` 与脱敏 message。 |

## Returns

[`DevToolsErrorPayload`](/api/rx-devtools/interfaces/DevToolsErrorPayload.md)

冻结形状的 [DevToolsErrorPayload](/api/rx-devtools/interfaces/DevToolsErrorPayload.md)。

## Throws

TypeError 当 message 未通过脱敏校验时——宁可让实现崩在开发期，也不把路径发出去。
