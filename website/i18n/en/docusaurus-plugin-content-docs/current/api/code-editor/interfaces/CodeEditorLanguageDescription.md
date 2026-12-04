# CodeEditorLanguageDescription

Defined in: [languages.ts:16](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/languages.ts#L16)

## Properties

### alias \{#alias\}

```ts
readonly alias: readonly string[];
```

Defined in: [languages.ts:18](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/languages.ts#L18)

---

### extensions \{#extensions\}

```ts
readonly extensions: readonly string[];
```

Defined in: [languages.ts:19](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/languages.ts#L19)

---

### filename \{#filename\}

```ts
readonly filename: RegExp | undefined;
```

Defined in: [languages.ts:20](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/languages.ts#L20)

---

### name \{#name\}

```ts
readonly name: string;
```

Defined in: [languages.ts:17](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/languages.ts#L17)

---

### support \{#support\}

```ts
readonly support: CodeEditorLanguageSupport | undefined;
```

Defined in: [languages.ts:21](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/languages.ts#L21)

## Methods

### load() \{#load\}

```ts
load(): Promise<CodeEditorLanguageSupport>;
```

Defined in: [languages.ts:22](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/languages.ts#L22)

#### Returns

`Promise`&lt;[`CodeEditorLanguageSupport`](/api/code-editor/interfaces/CodeEditorLanguageSupport.md)&gt;
