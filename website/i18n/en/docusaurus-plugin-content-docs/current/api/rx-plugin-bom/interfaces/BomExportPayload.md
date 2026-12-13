# BomExportPayload

Defined in: [packages/rx-plugin-bom/src/resolve/export-contract.ts:39](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/export-contract.ts#L39)

导出体：`version` + 导出时点 + 组织维度（AC#4：`org_id` 在契约里显式）+ resolution
manifest（US-508 / AC#9）+ 各层行数组。行是**按 [EXPORT\_TABLE\_COLUMNS](/api/rx-plugin-bom/variables/EXPORT_TABLE_COLUMNS.md) 列序的
位置数组**，十进制字段为规范十进制串。

## Properties

### dependencies? \{#dependencies\}

```ts
dependencies?: BomExportDependencies;
```

Defined in: [packages/rx-plugin-bom/src/resolve/export-contract.ts:56](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/export-contract.ts#L56)

v2联产的已发布输出依赖；v1不增加空字段。

---

### designators \{#designators\}

```ts
designators: unknown[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/export-contract.ts:49](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/export-contract.ts#L49)

---

### exportedAt \{#exportedat\}

```ts
exportedAt: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/export-contract.ts:41](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/export-contract.ts#L41)

---

### headers \{#headers\}

```ts
headers: unknown[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/export-contract.ts:46](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/export-contract.ts#L46)

---

### items \{#items\}

```ts
items: unknown[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/export-contract.ts:44](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/export-contract.ts#L44)

---

### lines \{#lines\}

```ts
lines: unknown[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/export-contract.ts:47](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/export-contract.ts#L47)

---

### manifest \{#manifest\}

```ts
manifest: Record<string, unknown>;
```

Defined in: [packages/rx-plugin-bom/src/resolve/export-contract.ts:43](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/export-contract.ts#L43)

---

### occurrences \{#occurrences\}

```ts
occurrences: unknown[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/export-contract.ts:48](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/export-contract.ts#L48)

---

### operationSplits \{#operationsplits\}

```ts
operationSplits: unknown[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/export-contract.ts:51](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/export-contract.ts#L51)

---

### orgId \{#orgid\}

```ts
orgId: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/export-contract.ts:42](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/export-contract.ts#L42)

---

### outputs \{#outputs\}

```ts
outputs: OutputLine[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/export-contract.ts:53](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/export-contract.ts#L53)

---

### penetrations \{#penetrations\}

```ts
penetrations: PenetrationRecord[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/export-contract.ts:54](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/export-contract.ts#L54)

---

### requirementLines \{#requirementlines\}

```ts
requirementLines: RequirementLine[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/export-contract.ts:52](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/export-contract.ts#L52)

---

### revisions \{#revisions\}

```ts
revisions: unknown[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/export-contract.ts:45](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/export-contract.ts#L45)

---

### substituteGroups \{#substitutegroups\}

```ts
substituteGroups: unknown[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/export-contract.ts:50](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/export-contract.ts#L50)

---

### version \{#version\}

```ts
version: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/export-contract.ts:40](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/export-contract.ts#L40)
