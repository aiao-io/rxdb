# DEVTOOLS_PROVIDER_KINDS

```ts
const DEVTOOLS_PROVIDER_KINDS: object;
```

Defined in: [provider/descriptor.ts:32](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/provider/descriptor.ts#L32)

每个领域允许的语义 kind。

## Type Declaration

### database \{#database\}

```ts
readonly database: readonly ["rxdb", "unavailable"];
```

### files \{#files\}

```ts
readonly files: readonly ["opfs", "native-files", "unavailable"];
```

### settings \{#settings\}

```ts
readonly settings: readonly ["opfs", "idb", "sqlite", "unavailable"];
```
