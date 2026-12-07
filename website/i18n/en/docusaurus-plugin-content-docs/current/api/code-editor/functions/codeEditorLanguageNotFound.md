# codeEditorLanguageNotFound()

```ts
function codeEditorLanguageNotFound(language): CodeEditorLanguageError;
```

Defined in: [language-error.ts:48](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/language-error.ts#L48)

构造「语言名查不到」的错误载荷。

## Parameters

| Parameter  | Type     | Description      |
| ---------- | -------- | ---------------- |
| `language` | `string` | 未能解析的语言名 |

## Returns

[`CodeEditorLanguageError`](/api/code-editor/interfaces/CodeEditorLanguageError.md)

`kind` 为 `'not-found'` 的载荷，`cause` 为 `undefined`
