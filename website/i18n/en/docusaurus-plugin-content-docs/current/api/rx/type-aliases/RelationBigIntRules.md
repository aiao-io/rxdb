---
sidebar_label: 'RelationBigIntRules⟨K, VT⟩'
---

# RelationBigIntRules`<K, VT>`

```ts
type RelationBigIntRules<K, VT> =
  RuleEqualNullable<K, VT> | RuleNumberNonNullable<K, VT> | RuleIn<K, VT> | RuleBetween<K, VT>;
```

Defined in: [rx/src/repository/relation-query.interface.ts:69](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/repository/relation-query.interface.ts#L69)

bigint

## Type Parameters

| Type Parameter                      |
| ----------------------------------- |
| <a id="type-parameter-k"></a> `K`   |
| <a id="type-parameter-vt"></a> `VT` |
