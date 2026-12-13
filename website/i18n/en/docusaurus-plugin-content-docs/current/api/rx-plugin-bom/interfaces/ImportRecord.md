# ImportRecord

Defined in: [packages/rx-plugin-bom/src/resolve/import-contract.ts:244](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/import-contract.ts#L244)

一条已解析的导入记录：层 + 自然键 + 原始数据（含 `source_ref`）。

## Properties

### data \{#data\}

```ts
data: Record<string, unknown>;
```

Defined in: [packages/rx-plugin-bom/src/resolve/import-contract.ts:247](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/import-contract.ts#L247)

---

### kind \{#kind\}

```ts
kind:
  | "item"
  | "revision"
  | "header"
  | "line"
  | "designator"
  | "occurrence"
  | "substitute_group"
  | "operation_split";
```

Defined in: [packages/rx-plugin-bom/src/resolve/import-contract.ts:245](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/import-contract.ts#L245)

---

### naturalKey \{#naturalkey\}

```ts
naturalKey: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/import-contract.ts:246](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/import-contract.ts#L246)
