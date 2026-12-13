---
sidebar_label: 'GraphEdgeProperties⟨TFilter⟩'
---

# GraphEdgeProperties`<TFilter>`

```ts
type GraphEdgeProperties<TFilter> = 'properties' extends keyof TFilter ? EdgePropsOf<TFilter> : never;
```

Defined in: [packages/rx-plugin-graph/src/graph-repository.interface.ts:110](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-graph/src/graph-repository.interface.ts#L110)

## Type Parameters

| Type Parameter                                                                                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-tfilter"></a> `TFilter` _extends_ [`EdgeFilterOptions`](/api/rx-plugin-graph/type-aliases/EdgeFilterOptions.md) |
