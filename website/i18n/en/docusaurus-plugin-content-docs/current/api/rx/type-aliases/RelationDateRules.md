---
sidebar_label: 'RelationDateRules⟨K, VT⟩'
---

# RelationDateRules`<K, VT>`

```ts
type RelationDateRules<K, VT> =
  RuleEqualNullable<K, VT> | RuleNumberNonNullable<K, VT> | RuleIn<K, VT> | RuleBetween<K, VT>;
```

Defined in: [packages/rx/src/repository/relation-query.interface.ts:80](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/repository/relation-query.interface.ts#L80)

日期

## Type Parameters

| Type Parameter                      |
| ----------------------------------- |
| <a id="type-parameter-k"></a> `K`   |
| <a id="type-parameter-vt"></a> `VT` |
