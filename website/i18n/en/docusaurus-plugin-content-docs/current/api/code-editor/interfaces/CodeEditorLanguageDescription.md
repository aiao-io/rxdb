# CodeEditorLanguageDescription

Defined in: [code-editor/src/languages.ts:16](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/code-editor/src/languages.ts#L16)

## Properties

### alias \{#alias\}

```ts
readonly alias: readonly string[];
```

Defined in: [code-editor/src/languages.ts:18](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/code-editor/src/languages.ts#L18)

---

### extensions \{#extensions\}

```ts
readonly extensions: readonly string[];
```

Defined in: [code-editor/src/languages.ts:19](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/code-editor/src/languages.ts#L19)

---

### filename \{#filename\}

```ts
readonly filename: RegExp | undefined;
```

Defined in: [code-editor/src/languages.ts:20](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/code-editor/src/languages.ts#L20)

---

### name \{#name\}

```ts
readonly name: string;
```

Defined in: [code-editor/src/languages.ts:17](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/code-editor/src/languages.ts#L17)

---

### support \{#support\}

```ts
readonly support: CodeEditorLanguageSupport | undefined;
```

Defined in: [code-editor/src/languages.ts:21](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/code-editor/src/languages.ts#L21)

## Methods

### load() \{#load\}

```ts
load(): Promise<CodeEditorLanguageSupport>;
```

Defined in: [code-editor/src/languages.ts:22](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/code-editor/src/languages.ts#L22)

#### Returns

`Promise`&lt;[`CodeEditorLanguageSupport`](/api/code-editor/interfaces/CodeEditorLanguageSupport.md)&gt;
