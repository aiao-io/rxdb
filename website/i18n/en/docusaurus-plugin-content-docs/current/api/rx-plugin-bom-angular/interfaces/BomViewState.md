# BomViewState

Defined in: packages/rx-plugin-bom/dist/view-types.d.ts:66

三端使用同一状态；后台刷新保留原节点，避免销毁未变路径的 DOM。

## Properties

### editor \{#editor\}

```ts
editor: BomLineEditorState;
```

Defined in: packages/rx-plugin-bom/dist/view-types.d.ts:74

***

### error \{#error\}

```ts
error: unknown;
```

Defined in: packages/rx-plugin-bom/dist/view-types.d.ts:72

***

### nodes \{#nodes\}

```ts
nodes: readonly BomViewNode[];
```

Defined in: packages/rx-plugin-bom/dist/view-types.d.ts:68

***

### phase \{#phase\}

```ts
phase: "error" | "loading" | "idle" | "empty" | "success";
```

Defined in: packages/rx-plugin-bom/dist/view-types.d.ts:67

***

### quantityError \{#quantityerror\}

```ts
quantityError: unknown;
```

Defined in: packages/rx-plugin-bom/dist/view-types.d.ts:71

***

### refreshing \{#refreshing\}

```ts
refreshing: boolean;
```

Defined in: packages/rx-plugin-bom/dist/view-types.d.ts:73

***

### truncated \{#truncated\}

```ts
truncated: 
  | {
  reason: TruncationReason;
}
  | null;
```

Defined in: packages/rx-plugin-bom/dist/view-types.d.ts:70

***

### unresolved \{#unresolved\}

```ts
unresolved: readonly BomViewCandidate[];
```

Defined in: packages/rx-plugin-bom/dist/view-types.d.ts:69
