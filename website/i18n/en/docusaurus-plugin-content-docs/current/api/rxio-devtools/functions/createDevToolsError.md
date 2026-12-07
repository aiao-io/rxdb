# createDevToolsError()

```ts
function createDevToolsError(code, options?): DevToolsErrorPayload;
```

Defined in: [v2/errors.ts:146](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/v2/errors.ts#L146)

创建对外错误 envelope。

## Parameters

| Parameter  | Type                                                                            | Description                         |
| ---------- | ------------------------------------------------------------------------------- | ----------------------------------- |
| `code`     | [`DevToolsErrorCode`](/api/rxio-devtools/type-aliases/DevToolsErrorCode.md)     | 穷举联合中的错误码。                |
| `options?` | [`DevToolsErrorOptions`](/api/rxio-devtools/interfaces/DevToolsErrorOptions.md) | 可选的 `retryable` 与脱敏 message。 |

## Returns

[`DevToolsErrorPayload`](/api/rxio-devtools/interfaces/DevToolsErrorPayload.md)

冻结形状的 [DevToolsErrorPayload](/api/rxio-devtools/interfaces/DevToolsErrorPayload.md)。

## Throws

TypeError 当 message 未通过脱敏校验时——宁可让实现崩在开发期，也不把路径发出去。
