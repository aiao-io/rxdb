# findLanguageByName()

```ts
function findLanguageByName(name, supportedLanguages?): CodeEditorLanguageDescription | null;
```

Defined in: [code-editor/src/languages.ts:218](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/code-editor/src/languages.ts#L218)

## Parameters

| Parameter             | Type                                                                                                       | Default value       |
| --------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------- |
| `name`                | `string`                                                                                                   | `undefined`         |
| `supportedLanguages?` | readonly [`CodeEditorLanguageDescription`](/api/code-editor/interfaces/CodeEditorLanguageDescription.md)[] | `SUPPORT_LANGUAGES` |

## Returns

\| [`CodeEditorLanguageDescription`](/api/code-editor/interfaces/CodeEditorLanguageDescription.md)
\| `null`
