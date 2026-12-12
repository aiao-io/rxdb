---
sidebar_label: 'GraphEdgeProperties⟨TFilter⟩'
---

# GraphEdgeProperties`<TFilter>`

```ts
type GraphEdgeProperties<TFilter> = 'properties' extends keyof TFilter ? EdgePropsOf<TFilter> : never;
```

Defined in: [rx-plugin-graph/src/graph-repository.interface.ts:110](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-graph/src/graph-repository.interface.ts#L110)

## Type Parameters

| Type Parameter                                                                                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------- |
| <a id="type-parameter-tfilter"></a> `TFilter` _extends_ [`EdgeFilterOptions`](/api/rx-plugin-graph/type-aliases/EdgeFilterOptions.md) |
