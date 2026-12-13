# EcnDiffEntry

Defined in: [packages/rx-plugin-bom/src/resolve/ecn.ts:91](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/ecn.ts#L91)

ECN 差异的一行（AC#2）：按逻辑行对齐的生效前后对比。

## Properties

### after \{#after\}

```ts
after: EcnDiffOccurrence | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/ecn.ts:98](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/ecn.ts#L98)

生效后发生项，查询结果额外携带单位、换算、损耗及投料规则。

---

### before \{#before\}

```ts
before: EcnDiffOccurrence | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/ecn.ts:96](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/ecn.ts#L96)

生效前发生项，查询结果额外携带单位、换算、损耗及投料规则。

---

### kind \{#kind\}

```ts
kind: 'added' | 'removed' | 'qty_changed' | 'child_changed';
```

Defined in: [packages/rx-plugin-bom/src/resolve/ecn.ts:92](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/ecn.ts#L92)

---

### lineId \{#lineid\}

```ts
lineId: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/ecn.ts:93](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/ecn.ts#L93)

---

### lineNo \{#lineno\}

```ts
lineNo: number;
```

Defined in: [packages/rx-plugin-bom/src/resolve/ecn.ts:94](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/ecn.ts#L94)
