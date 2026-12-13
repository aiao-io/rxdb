# ExportSerializeMeta

Defined in: [packages/rx-plugin-bom/src/resolve/export-contract.ts:232](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/export-contract.ts#L232)

序列化所需的元数据（由调用方给定，本模块不读时钟）。

## Properties

### dependencies? \{#dependencies\}

```ts
dependencies?: BomExportDependencies;
```

Defined in: [packages/rx-plugin-bom/src/resolve/export-contract.ts:236](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/export-contract.ts#L236)

v2已发布输出主数据声明，待目标库预先具备。

---

### exportedAt \{#exportedat\}

```ts
exportedAt: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/export-contract.ts:240](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/export-contract.ts#L240)

导出时点（ISO 文本；同上下文无写入时两次导出逐字节一致，AC#9）。

---

### manifest \{#manifest\}

```ts
manifest: Record<string, unknown>;
```

Defined in: [packages/rx-plugin-bom/src/resolve/export-contract.ts:242](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/export-contract.ts#L242)

resolution manifest（US-508 / AC#9）。

---

### orgId \{#orgid\}

```ts
orgId: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/export-contract.ts:238](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/export-contract.ts#L238)

组织/工厂（AC#4：组织维度在契约里显式）。

---

### version? \{#version\}

```ts
version?: "1" | "2";
```

Defined in: [packages/rx-plugin-bom/src/resolve/export-contract.ts:234](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/export-contract.ts#L234)

显式联产选择v2；未提供时保持v1。
