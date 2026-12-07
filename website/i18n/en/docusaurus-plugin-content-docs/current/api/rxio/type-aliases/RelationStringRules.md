---
sidebar_label: 'RelationStringRules⟨K, VT⟩'
---

# RelationStringRules`<K, VT>`

```ts
type RelationStringRules<K, VT> =
  RuleEqualNullable<K, VT> | RuleStringNonNullable<K, VT> | RuleIn<K, VT> | RuleBetween<K, VT>;
```

Defined in: [rxio/src/repository/relation-query.interface.ts:57](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/repository/relation-query.interface.ts#L57)

字符串

## Type Parameters

| Type Parameter                      |
| ----------------------------------- |
| <a id="type-parameter-k"></a> `K`   |
| <a id="type-parameter-vt"></a> `VT` |
