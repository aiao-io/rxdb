---
sidebar_label: 'EdgeFilterOptionsFull⟨EdgeProperties⟩'
---

# EdgeFilterOptionsFull`<EdgeProperties>`

Defined in: [rxio-plugin-graph/src/graph-repository.interface.ts:66](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-graph/src/graph-repository.interface.ts#L66)

边过滤条件（权重 + 属性）

## Extends

- [`EdgeFilterOptionsWithWeight`](/api/rxio-plugin-graph/interfaces/EdgeFilterOptionsWithWeight.md)
- [`EdgeFilterOptionsWithProperties`](/api/rxio-plugin-graph/interfaces/EdgeFilterOptionsWithProperties.md)&lt;`EdgeProperties`&gt;

## Type Parameters

| Type Parameter                                              | Default type                                                                                    |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| <a id="type-parameter-edgeproperties"></a> `EdgeProperties` | [`GraphEdgePropertiesRecord`](/api/rxio-plugin-graph/type-aliases/GraphEdgePropertiesRecord.md) |

## Properties

### properties? \{#properties\}

```ts
properties?: EdgeProperties;
```

Defined in: [rxio-plugin-graph/src/graph-repository.interface.ts:60](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-graph/src/graph-repository.interface.ts#L60)

边属性过滤（简单键值匹配）

#### Example

```ts
{ category: 'business', type: 'partner' }
```

#### Remarks

仅支持相等匹配，不支持范围/模糊查询

#### Inherited from

[`EdgeFilterOptionsWithProperties`](/api/rxio-plugin-graph/interfaces/EdgeFilterOptionsWithProperties.md).[`properties`](/api/rxio-plugin-graph/interfaces/EdgeFilterOptionsWithProperties.md#properties)

---

### weight? \{#weight\}

```ts
weight?: object;
```

Defined in: [rxio-plugin-graph/src/graph-repository.interface.ts:46](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-graph/src/graph-repository.interface.ts#L46)

权重范围过滤

#### max?

```ts
max?: number;
```

#### min?

```ts
min?: number;
```

#### Example

```ts
{ min: 1, max: 10 }
```

#### Inherited from

[`EdgeFilterOptionsWithWeight`](/api/rxio-plugin-graph/interfaces/EdgeFilterOptionsWithWeight.md).[`weight`](/api/rxio-plugin-graph/interfaces/EdgeFilterOptionsWithWeight.md#weight)
