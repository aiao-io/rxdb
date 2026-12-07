---
sidebar_label: 'GraphEdgeInfoType⟨TFilter⟩'
---

# GraphEdgeInfoType`<TFilter>`

```ts
type GraphEdgeInfoType<TFilter> =
  'weight' extends keyof TFilter ?
    'properties' extends keyof TFilter ?
      EdgeInfoFull<EdgePropsOf<TFilter>>
    : EdgeInfoWithWeight
  : 'properties' extends keyof TFilter ? EdgeInfoWithProperties<EdgePropsOf<TFilter>>
  : EdgeInfo;
```

Defined in: [rxio-plugin-graph/src/graph-repository.interface.ts:113](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-graph/src/graph-repository.interface.ts#L113)

## Type Parameters

| Type Parameter                                                                                                                          |
| --------------------------------------------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-tfilter"></a> `TFilter` _extends_ [`EdgeFilterOptions`](/api/rxio-plugin-graph/type-aliases/EdgeFilterOptions.md) |
