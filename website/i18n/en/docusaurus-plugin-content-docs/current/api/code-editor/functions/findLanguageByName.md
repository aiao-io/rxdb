# findLanguageByName()

```ts
function findLanguageByName(name, supportedLanguages?): CodeEditorLanguageDescription | null;
```

Defined in: [languages.ts:218](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/languages.ts#L218)

## Parameters

| Parameter             | Type                                                                                                       | Default value       |
| --------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------- |
| `name`                | `string`                                                                                                   | `undefined`         |
| `supportedLanguages?` | readonly [`CodeEditorLanguageDescription`](/api/code-editor/interfaces/CodeEditorLanguageDescription.md)[] | `SUPPORT_LANGUAGES` |

## Returns

\| [`CodeEditorLanguageDescription`](/api/code-editor/interfaces/CodeEditorLanguageDescription.md)
\| `null`
