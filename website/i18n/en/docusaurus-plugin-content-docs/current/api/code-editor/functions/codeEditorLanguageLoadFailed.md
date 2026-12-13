# codeEditorLanguageLoadFailed()

```ts
function codeEditorLanguageLoadFailed(language, cause): CodeEditorLanguageError;
```

Defined in: [packages/code-editor/src/language-error.ts:64](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/code-editor/src/language-error.ts#L64)

构造「语言加载失败」的错误载荷。

## Parameters

| Parameter  | Type      | Description                                                                                             |
| ---------- | --------- | ------------------------------------------------------------------------------------------------------- |
| `language` | `string`  | 加载失败的语言名                                                                                        |
| `cause`    | `unknown` | loader 的 rejection 值，原样透传 —— 不做 `Error` 包装， 否则宿主拿不到原始的网络错误码或 chunk 加载错误 |

## Returns

[`CodeEditorLanguageError`](/api/code-editor/interfaces/CodeEditorLanguageError.md)

`kind` 为 `'load-failed'` 的载荷
