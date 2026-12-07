# describeBoardFailure()

```ts
function describeBoardFailure(error): string;
```

Defined in: [rxio-plugin-board/src/write-notifier.ts:35](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-board/src/write-notifier.ts#L35)

把任意错误归纳成可展示的原因：稳定错误码优先（`reason` / `code`），不解析 message 文本。

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `error`   | `unknown` |

## Returns

`string`
