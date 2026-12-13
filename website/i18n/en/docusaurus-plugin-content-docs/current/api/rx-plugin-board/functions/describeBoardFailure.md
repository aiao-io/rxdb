# describeBoardFailure()

```ts
function describeBoardFailure(error): string;
```

Defined in: [rx-plugin-board/src/write-notifier.ts:35](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-board/src/write-notifier.ts#L35)

把任意错误归纳成可展示的原因：稳定错误码优先（`reason` / `code`），不解析 message 文本。

## Parameters

| Parameter | Type      |
| --------- | --------- |
| `error`   | `unknown` |

## Returns

`string`
