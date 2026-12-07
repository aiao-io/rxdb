---
sidebar_label: 'GraphPath⟨T⟩'
---

# GraphPath`<T>`

Defined in: [rxio-plugin-graph/dist/graph-repository.interface.d.ts:255](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-graph/dist/graph-repository.interface.d.ts#L255)

图路径结果

## Type Parameters

| Type Parameter                                                                                   |
| ------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-t"></a> `T` _extends_ [`EntityType`](/api/rxio/type-aliases/EntityType.md) |

## Properties

### edges \{#edges\}

```ts
edges: object[];
```

Defined in: [rxio-plugin-graph/dist/graph-repository.interface.d.ts:264](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-graph/dist/graph-repository.interface.d.ts#L264)

路径上的边数组（按顺序）

#### properties?

```ts
properties?:
  | GraphEdgePropertiesRecord
  | null;
```

#### sourceId

```ts
sourceId: string;
```

#### targetId

```ts
targetId: string;
```

#### weight?

```ts
weight?: number | null;
```

---

### length \{#length\}

```ts
length: number;
```

Defined in: [rxio-plugin-graph/dist/graph-repository.interface.d.ts:273](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-graph/dist/graph-repository.interface.d.ts#L273)

路径长度（跳数）

---

### nodes \{#nodes\}

```ts
nodes: (InstanceType < T) > [];
```

Defined in: [rxio-plugin-graph/dist/graph-repository.interface.d.ts:260](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-graph/dist/graph-repository.interface.d.ts#L260)

路径上的节点数组（按顺序）
包括源节点和目标节点

---

### totalWeight? \{#totalweight\}

```ts
totalWeight?: number;
```

Defined in: [rxio-plugin-graph/dist/graph-repository.interface.d.ts:277](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-graph/dist/graph-repository.interface.d.ts#L277)

总权重（如果启用了边权重）
