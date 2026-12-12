# ExpansionResult

Defined in: [rx-plugin-bom/src/resolve/expansion.ts:79](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-bom/src/resolve/expansion.ts#L79)

展开 / 反查结果：BFS 序节点 + 截断标记（null = 完整）。

## Properties

### context \{#context\}

```ts
context: ResolutionContext;
```

Defined in: [rx-plugin-bom/src/resolve/expansion.ts:80](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-bom/src/resolve/expansion.ts#L80)

***

### nodes \{#nodes\}

```ts
nodes: ExpansionNode[];
```

Defined in: [rx-plugin-bom/src/resolve/expansion.ts:81](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-bom/src/resolve/expansion.ts#L81)

***

### truncated \{#truncated\}

```ts
truncated: 
  | {
  reason: TruncationReason;
}
  | null;
```

Defined in: [rx-plugin-bom/src/resolve/expansion.ts:84](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-bom/src/resolve/expansion.ts#L84)

触顶的预算项；null 表示未被截断（完整结果）。

***

### unresolved? \{#unresolved\}

```ts
unresolved?: UnresolvedAlternative[];
```

Defined in: [rx-plugin-bom/src/resolve/expansion.ts:82](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-plugin-bom/src/resolve/expansion.ts#L82)
