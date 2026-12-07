---
sidebar_label: 'GraphEdgeProperties⟨TFilter⟩'
---

# GraphEdgeProperties`<TFilter>`

```ts
type GraphEdgeProperties<TFilter> = 'properties' extends keyof TFilter ? EdgePropsOf<TFilter> : never;
```

Defined in: [rxio-plugin-graph/src/graph-repository.interface.ts:110](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-graph/src/graph-repository.interface.ts#L110)

## Type Parameters

| Type Parameter                                                                                                                          |
| --------------------------------------------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-tfilter"></a> `TFilter` _extends_ [`EdgeFilterOptions`](/api/rxio-plugin-graph/type-aliases/EdgeFilterOptions.md) |
