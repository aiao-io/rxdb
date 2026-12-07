---
sidebar_label: 'StringRules⟨T, K, VT⟩'
---

# StringRules`<T, K, VT>`

```ts
type StringRules<T, K, VT> =
  | RuleOperatorNullable<T, K>
  | RuleEqualNullable<T, K, VT>
  | RuleStringNonNullable<T, K, VT>
  | RuleIn<T, K, VT>
  | RuleBetween<T, K, VT>;
```

Defined in: [rxio/src/repository/query.interface.ts:192](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/repository/query.interface.ts#L192)

字符串

## Type Parameters

| Type Parameter                                                     | Default type           |
| ------------------------------------------------------------------ | ---------------------- |
| <a id="type-parameter-t"></a> `T`                                  | -                      |
| <a id="type-parameter-k"></a> `K` _extends_ `StringKey`&lt;`T`&gt; | `StringKey`&lt;`T`&gt; |
| <a id="type-parameter-vt"></a> `VT`                                | `T`\[`K`\]             |
