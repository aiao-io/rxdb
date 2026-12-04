---
sidebar_label: 'GraphEdgeProperties⟨TFilter⟩'
---

# GraphEdgeProperties`<TFilter>`

```ts
type GraphEdgeProperties<TFilter> = 'properties' extends keyof TFilter ? EdgePropsOf<TFilter> : never;
```

Defined in: [rx-plugin-graph/src/graph-repository.interface.ts:110](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/rx-plugin-graph/src/graph-repository.interface.ts#L110)

## Type Parameters

| Type Parameter                                                                                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-tfilter"></a> `TFilter` _extends_ [`EdgeFilterOptions`](/api/rx-plugin-graph/type-aliases/EdgeFilterOptions.md) |
