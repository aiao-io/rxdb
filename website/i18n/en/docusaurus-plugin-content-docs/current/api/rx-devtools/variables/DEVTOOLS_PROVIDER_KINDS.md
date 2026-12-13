# DEVTOOLS_PROVIDER_KINDS

```ts
const DEVTOOLS_PROVIDER_KINDS: object;
```

Defined in: [packages/rx-devtools/src/provider/descriptor.ts:32](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/provider/descriptor.ts#L32)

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
