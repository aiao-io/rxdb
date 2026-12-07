---
sidebar_label: 'GraphEdgeProperties⟨TFilter⟩'
---

# GraphEdgeProperties`<TFilter>`

```ts
type GraphEdgeProperties<TFilter> = 'properties' extends keyof TFilter ? EdgePropsOf<TFilter> : never;
```

Defined in: [rxio-plugin-graph/src/graph-repository.interface.ts:110](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/rxio-plugin-graph/src/graph-repository.interface.ts#L110)

## Type Parameters

| Type Parameter                                                                                                                          |
| --------------------------------------------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-tfilter"></a> `TFilter` _extends_ [`EdgeFilterOptions`](/api/rxio-plugin-graph/type-aliases/EdgeFilterOptions.md) |
