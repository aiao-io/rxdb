# DEVTOOLS_PROVIDER_KINDS

```ts
const DEVTOOLS_PROVIDER_KINDS: object;
```

Defined in: [provider/descriptor.ts:32](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/provider/descriptor.ts#L32)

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
