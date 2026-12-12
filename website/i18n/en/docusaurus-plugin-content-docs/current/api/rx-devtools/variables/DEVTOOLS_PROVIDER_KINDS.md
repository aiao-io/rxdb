# DEVTOOLS_PROVIDER_KINDS

```ts
const DEVTOOLS_PROVIDER_KINDS: object;
```

Defined in: [rx-devtools/src/provider/descriptor.ts:32](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-devtools/src/provider/descriptor.ts#L32)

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
