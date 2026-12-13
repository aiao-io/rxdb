---
sidebar_label: 'EdgeInfoWithProperties⟨EdgeProperties⟩'
---

# EdgeInfoWithProperties`<EdgeProperties>`

Defined in: [packages/rx-plugin-graph/src/graph-repository.interface.ts:88](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-graph/src/graph-repository.interface.ts#L88)

边信息（带属性）

## Extends

- [`EdgeInfo`](/api/rx-plugin-graph/interfaces/EdgeInfo.md)

## Extended by

- [`EdgeInfoFull`](/api/rx-plugin-graph/interfaces/EdgeInfoFull.md)

## Type Parameters

| Type Parameter                                              | Default type                                                                                  |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| <a id="type-parameter-edgeproperties"></a> `EdgeProperties` | [`GraphEdgePropertiesRecord`](/api/rx-plugin-graph/type-aliases/GraphEdgePropertiesRecord.md) |

## Properties

### direction \{#direction\}

```ts
direction: 'in' | 'out';
```

Defined in: [packages/rx-plugin-graph/src/graph-repository.interface.ts:75](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-graph/src/graph-repository.interface.ts#L75)

#### Inherited from

[`EdgeInfo`](/api/rx-plugin-graph/interfaces/EdgeInfo.md).[`direction`](/api/rx-plugin-graph/interfaces/EdgeInfo.md#direction)

---

### properties \{#properties\}

```ts
properties: EdgeProperties | null;
```

Defined in: [packages/rx-plugin-graph/src/graph-repository.interface.ts:89](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-graph/src/graph-repository.interface.ts#L89)

---

### sourceId \{#sourceid\}

```ts
sourceId: string;
```

Defined in: [packages/rx-plugin-graph/src/graph-repository.interface.ts:73](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-graph/src/graph-repository.interface.ts#L73)

#### Inherited from

[`EdgeInfo`](/api/rx-plugin-graph/interfaces/EdgeInfo.md).[`sourceId`](/api/rx-plugin-graph/interfaces/EdgeInfo.md#sourceid)

---

### targetId \{#targetid\}

```ts
targetId: string;
```

Defined in: [packages/rx-plugin-graph/src/graph-repository.interface.ts:74](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-graph/src/graph-repository.interface.ts#L74)

#### Inherited from

[`EdgeInfo`](/api/rx-plugin-graph/interfaces/EdgeInfo.md).[`targetId`](/api/rx-plugin-graph/interfaces/EdgeInfo.md#targetid)
