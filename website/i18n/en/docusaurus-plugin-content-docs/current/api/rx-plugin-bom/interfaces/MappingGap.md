# MappingGap

Defined in: [packages/rx-plugin-bom/src/resolve/bom-map.ts:320](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/bom-map.ts#L320)

缺口查询结果：一条映射的基线/当前差异。

## Properties

### appeared \{#appeared\}

```ts
appeared: MappingStep[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/bom-map.ts:335](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/bom-map.ts#L335)

当前新出现（基线没有）的步骤。

---

### differences \{#differences\}

```ts
differences: object[];
```

Defined in: [packages/rx-plugin-bom/src/resolve/bom-map.ts:333](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/bom-map.ts#L333)

逐步差异：基线步骤 → 当前步骤（null = 消失；kind = 变化类别）。

#### baseline

```ts
baseline: MappingStep;
```

#### current

```ts
current: MappingStep | null;
```

#### kind

```ts
kind: 'changed' | 'missing';
```

---

### invalid \{#invalid\}

```ts
invalid:
  | {
  reason: string;
}
  | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/bom-map.ts:331](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/bom-map.ts#L331)

路径失效（与覆盖率 `invalid` 同一判据与原因文本）：路径级映射失去相邻性、源行或目标行失去该侧范围成员资格；
不算无缺口，也不只靠差异步骤消失来表达。差异照常给出；仍有效为 null。

---

### mappingId \{#mappingid\}

```ts
mappingId: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/bom-map.ts:321](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/bom-map.ts#L321)

---

### relation \{#relation\}

```ts
relation: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/bom-map.ts:322](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/bom-map.ts#L322)

---

### targetLineId \{#targetlineid\}

```ts
targetLineId: string | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/bom-map.ts:324](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/bom-map.ts#L324)

映射的目标行（`removed` 无目标行时为 null）。

---

### undecidable \{#undecidable\}

```ts
undecidable:
  | {
  reason: string;
}
  | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/bom-map.ts:326](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/bom-map.ts#L326)

无法判定（unresolved / truncated）：点名原因，不算无缺口（AC#22）。
