---
sidebar_label: 'StringArrayRules⟨T, K, VT⟩'
---

# StringArrayRules`<T, K, VT>`

```ts
type StringArrayRules<T, K, VT> = RuleIn<T, K, VT>;
```

Defined in: [rxio/src/repository/query.interface.ts:254](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/repository/query.interface.ts#L254)

字符串数组

## Type Parameters

| Type Parameter                                                     | Default type           |
| ------------------------------------------------------------------ | ---------------------- |
| <a id="type-parameter-t"></a> `T`                                  | -                      |
| <a id="type-parameter-k"></a> `K` _extends_ `StringKey`&lt;`T`&gt; | `StringKey`&lt;`T`&gt; |
| <a id="type-parameter-vt"></a> `VT`                                | `T`\[`K`\]             |
