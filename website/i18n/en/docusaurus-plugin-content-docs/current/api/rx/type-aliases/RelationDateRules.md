---
sidebar_label: 'RelationDateRules⟨K, VT⟩'
---

# RelationDateRules`<K, VT>`

```ts
type RelationDateRules<K, VT> =
  RuleEqualNullable<K, VT> | RuleNumberNonNullable<K, VT> | RuleIn<K, VT> | RuleBetween<K, VT>;
```

Defined in: [rx/src/repository/relation-query.interface.ts:80](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/repository/relation-query.interface.ts#L80)

日期

## Type Parameters

| Type Parameter                      |
| ----------------------------------- |
| <a id="type-parameter-k"></a> `K`   |
| <a id="type-parameter-vt"></a> `VT` |
