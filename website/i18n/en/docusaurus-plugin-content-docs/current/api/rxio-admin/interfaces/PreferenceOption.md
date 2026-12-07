# PreferenceOption

Defined in: [preferences/schema/types.ts:10](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/preferences/schema/types.ts#L10)

选项。`labelKey` 走翻译，`label` 是字面量（动态选项如时区、语言）。

## Properties

### label? \{#label\}

```ts
readonly label?: string;
```

Defined in: [preferences/schema/types.ts:16](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/preferences/schema/types.ts#L16)

字面量文案，无 `labelKey` 时使用。

---

### labelKey? \{#labelkey\}

```ts
readonly labelKey?: string;
```

Defined in: [preferences/schema/types.ts:14](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/preferences/schema/types.ts#L14)

翻译键。

---

### value \{#value\}

```ts
readonly value: string;
```

Defined in: [preferences/schema/types.ts:12](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/preferences/schema/types.ts#L12)

选项值。
