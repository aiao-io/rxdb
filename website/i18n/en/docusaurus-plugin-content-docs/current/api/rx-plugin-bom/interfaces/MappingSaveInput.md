# MappingSaveInput

Defined in: [packages/rx-plugin-bom/src/resolve/bom-map.ts:26](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/bom-map.ts#L26)

一条映射的保存输入（scopeId + 六态 + 两侧行 + 可选路径）。

## Properties

### relation \{#relation\}

```ts
relation: 'added' | 'one_to_one' | 'split' | 'merge' | 'removed' | 'resequenced';
```

Defined in: [packages/rx-plugin-bom/src/resolve/bom-map.ts:28](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/bom-map.ts#L28)

---

### scopeId \{#scopeid\}

```ts
scopeId: string;
```

Defined in: [packages/rx-plugin-bom/src/resolve/bom-map.ts:27](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/bom-map.ts#L27)

---

### sourceLineId? \{#sourcelineid\}

```ts
sourceLineId?: string | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/bom-map.ts:29](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/bom-map.ts#L29)

---

### sourceLinePath? \{#sourcelinepath\}

```ts
sourceLinePath?: string[] | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/bom-map.ts:32](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/bom-map.ts#L32)

路径级映射：自范围 EBOM 根头行起的逻辑行序列（非空、逐级相邻、末元素 = sourceLineId）；行级映射省略。

---

### targetLineId? \{#targetlineid\}

```ts
targetLineId?: string | null;
```

Defined in: [packages/rx-plugin-bom/src/resolve/bom-map.ts:30](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/bom-map.ts#L30)
