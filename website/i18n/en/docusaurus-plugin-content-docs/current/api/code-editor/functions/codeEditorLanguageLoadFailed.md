# codeEditorLanguageLoadFailed()

```ts
function codeEditorLanguageLoadFailed(language, cause): CodeEditorLanguageError;
```

Defined in: [code-editor/src/language-error.ts:64](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/code-editor/src/language-error.ts#L64)

构造「语言加载失败」的错误载荷。

## Parameters

| Parameter  | Type      | Description                                                                                             |
| ---------- | --------- | ------------------------------------------------------------------------------------------------------- |
| `language` | `string`  | 加载失败的语言名                                                                                        |
| `cause`    | `unknown` | loader 的 rejection 值，原样透传 —— 不做 `Error` 包装， 否则宿主拿不到原始的网络错误码或 chunk 加载错误 |

## Returns

[`CodeEditorLanguageError`](/api/code-editor/interfaces/CodeEditorLanguageError.md)

`kind` 为 `'load-failed'` 的载荷
