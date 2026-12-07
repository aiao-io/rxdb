---
sidebar_label: 'EdgeFilterOptionsWithProperties⟨EdgeProperties⟩'
---

# EdgeFilterOptionsWithProperties`<EdgeProperties>`

Defined in: [rxio-plugin-graph/src/graph-repository.interface.ts:52](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-graph/src/graph-repository.interface.ts#L52)

边过滤条件（带属性）

## Extends

- [`EdgeFilterOptions`](/api/rxio-plugin-graph/type-aliases/EdgeFilterOptions.md)

## Extended by

- [`EdgeFilterOptionsFull`](/api/rxio-plugin-graph/interfaces/EdgeFilterOptionsFull.md)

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
