---
sidebar_label: 'EdgeInfoWithProperties⟨EdgeProperties⟩'
---

# EdgeInfoWithProperties`<EdgeProperties>`

Defined in: [rxio-plugin-graph/src/graph-repository.interface.ts:88](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-graph/src/graph-repository.interface.ts#L88)

边信息（带属性）

## Extends

- [`EdgeInfo`](/api/rxio-plugin-graph/interfaces/EdgeInfo.md)

## Extended by

- [`EdgeInfoFull`](/api/rxio-plugin-graph/interfaces/EdgeInfoFull.md)

## Type Parameters

| Type Parameter                                              | Default type                                                                                    |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| <a id="type-parameter-edgeproperties"></a> `EdgeProperties` | [`GraphEdgePropertiesRecord`](/api/rxio-plugin-graph/type-aliases/GraphEdgePropertiesRecord.md) |

## Properties

### direction \{#direction\}

```ts
direction: 'in' | 'out';
```

Defined in: [rxio-plugin-graph/src/graph-repository.interface.ts:75](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-graph/src/graph-repository.interface.ts#L75)

#### Inherited from

[`EdgeInfo`](/api/rxio-plugin-graph/interfaces/EdgeInfo.md).[`direction`](/api/rxio-plugin-graph/interfaces/EdgeInfo.md#direction)

---

### properties \{#properties\}

```ts
properties: EdgeProperties | null;
```

Defined in: [rxio-plugin-graph/src/graph-repository.interface.ts:89](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-graph/src/graph-repository.interface.ts#L89)

---

### sourceId \{#sourceid\}

```ts
sourceId: string;
```

Defined in: [rxio-plugin-graph/src/graph-repository.interface.ts:73](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-graph/src/graph-repository.interface.ts#L73)

#### Inherited from

[`EdgeInfo`](/api/rxio-plugin-graph/interfaces/EdgeInfo.md).[`sourceId`](/api/rxio-plugin-graph/interfaces/EdgeInfo.md#sourceid)

---

### targetId \{#targetid\}

```ts
targetId: string;
```

Defined in: [rxio-plugin-graph/src/graph-repository.interface.ts:74](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-graph/src/graph-repository.interface.ts#L74)

#### Inherited from

[`EdgeInfo`](/api/rxio-plugin-graph/interfaces/EdgeInfo.md).[`targetId`](/api/rxio-plugin-graph/interfaces/EdgeInfo.md#targetid)
