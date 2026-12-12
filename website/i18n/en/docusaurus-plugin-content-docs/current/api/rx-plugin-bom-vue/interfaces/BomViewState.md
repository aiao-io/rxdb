# BomViewState

Defined in: [rx-plugin-bom/dist/view-types.d.ts:66](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/rx-plugin-bom/dist/view-types.d.ts#L66)

三端使用同一状态；后台刷新保留原节点，避免销毁未变路径的 DOM。

## Properties

### editor \{#editor\}

```ts
editor: BomLineEditorState;
```

Defined in: [rx-plugin-bom/dist/view-types.d.ts:74](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/rx-plugin-bom/dist/view-types.d.ts#L74)

---

### error \{#error\}

```ts
error: unknown;
```

Defined in: [rx-plugin-bom/dist/view-types.d.ts:72](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/rx-plugin-bom/dist/view-types.d.ts#L72)

---

### nodes \{#nodes\}

```ts
nodes: readonly BomViewNode[];
```

Defined in: [rx-plugin-bom/dist/view-types.d.ts:68](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/rx-plugin-bom/dist/view-types.d.ts#L68)

---

### phase \{#phase\}

```ts
phase: 'idle' | 'loading' | 'empty' | 'success' | 'error';
```

Defined in: [rx-plugin-bom/dist/view-types.d.ts:67](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/rx-plugin-bom/dist/view-types.d.ts#L67)

---

### quantityError \{#quantityerror\}

```ts
quantityError: unknown;
```

Defined in: [rx-plugin-bom/dist/view-types.d.ts:71](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/rx-plugin-bom/dist/view-types.d.ts#L71)

---

### refreshing \{#refreshing\}

```ts
refreshing: boolean;
```

Defined in: [rx-plugin-bom/dist/view-types.d.ts:73](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/rx-plugin-bom/dist/view-types.d.ts#L73)

---

### truncated \{#truncated\}

```ts
truncated:
  | {
  reason: TruncationReason;
}
  | null;
```

Defined in: [rx-plugin-bom/dist/view-types.d.ts:70](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/rx-plugin-bom/dist/view-types.d.ts#L70)

---

### unresolved \{#unresolved\}

```ts
unresolved: readonly BomViewCandidate[];
```

Defined in: [rx-plugin-bom/dist/view-types.d.ts:69](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/rx-plugin-bom/dist/view-types.d.ts#L69)
