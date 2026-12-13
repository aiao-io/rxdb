---
sidebar_label: 'RelationStringRules⟨K, VT⟩'
---

# RelationStringRules`<K, VT>`

```ts
type RelationStringRules<K, VT> =
  RuleEqualNullable<K, VT> | RuleStringNonNullable<K, VT> | RuleIn<K, VT> | RuleBetween<K, VT>;
```

Defined in: [rx/src/repository/relation-query.interface.ts:57](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/repository/relation-query.interface.ts#L57)

字符串

## Type Parameters

| Type Parameter                      |
| ----------------------------------- |
| <a id="type-parameter-k"></a> `K`   |
| <a id="type-parameter-vt"></a> `VT` |
