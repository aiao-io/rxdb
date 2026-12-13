# findLanguageByName()

```ts
function findLanguageByName(name, supportedLanguages?): CodeEditorLanguageDescription | null;
```

Defined in: [packages/code-editor/src/languages.ts:218](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/code-editor/src/languages.ts#L218)

## Parameters

| Parameter             | Type                                                                                                       | Default value       |
| --------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------- |
| `name`                | `string`                                                                                                   | `undefined`         |
| `supportedLanguages?` | readonly [`CodeEditorLanguageDescription`](/api/code-editor/interfaces/CodeEditorLanguageDescription.md)[] | `SUPPORT_LANGUAGES` |

## Returns

\| [`CodeEditorLanguageDescription`](/api/code-editor/interfaces/CodeEditorLanguageDescription.md)
\| `null`
