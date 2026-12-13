# BomViewState

Defined in: [packages/rx-plugin-bom/src/view-types.ts:69](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/view-types.ts#L69)

三端使用同一状态；后台刷新保留原节点，避免销毁未变路径的 DOM。

## Properties

### editor \{#editor\}

```ts
editor: BomLineEditorState;
```

Defined in: [packages/rx-plugin-bom/src/view-types.ts:77](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/view-types.ts#L77)

---

### error \{#error\}

```ts
error: unknown;
```

Defined in: [packages/rx-plugin-bom/src/view-types.ts:75](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/view-types.ts#L75)

---

### nodes \{#nodes\}

```ts
nodes: readonly BomViewNode[];
```

Defined in: [packages/rx-plugin-bom/src/view-types.ts:71](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/view-types.ts#L71)

---

### phase \{#phase\}

```ts
phase: 'error' | 'idle' | 'loading' | 'success' | 'empty';
```

Defined in: [packages/rx-plugin-bom/src/view-types.ts:70](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/view-types.ts#L70)

---

### quantityError \{#quantityerror\}

```ts
quantityError: unknown;
```

Defined in: [packages/rx-plugin-bom/src/view-types.ts:74](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/view-types.ts#L74)

---

### refreshing \{#refreshing\}

```ts
refreshing: boolean;
```

Defined in: [packages/rx-plugin-bom/src/view-types.ts:76](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/view-types.ts#L76)

---

### truncated \{#truncated\}

```ts
truncated:
  | {
  reason: TruncationReason;
}
  | null;
```

Defined in: [packages/rx-plugin-bom/src/view-types.ts:73](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/view-types.ts#L73)

---

### unresolved \{#unresolved\}

```ts
unresolved: readonly BomViewCandidate[];
```

Defined in: [packages/rx-plugin-bom/src/view-types.ts:72](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/view-types.ts#L72)
