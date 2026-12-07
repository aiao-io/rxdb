---
sidebar_label: 'RelationDateRules⟨K, VT⟩'
---

# RelationDateRules`<K, VT>`

```ts
type RelationDateRules<K, VT> =
  RuleEqualNullable<K, VT> | RuleNumberNonNullable<K, VT> | RuleIn<K, VT> | RuleBetween<K, VT>;
```

Defined in: [rxio/src/repository/relation-query.interface.ts:80](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/repository/relation-query.interface.ts#L80)

日期

## Type Parameters

| Type Parameter                      |
| ----------------------------------- |
| <a id="type-parameter-k"></a> `K`   |
| <a id="type-parameter-vt"></a> `VT` |
