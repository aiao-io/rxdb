# CheckRuleGroup

Defined in: [rxio/src/entity/check-constraint.ts:97](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/check-constraint.ts#L97)

CHECK 规则组：与查询 `RuleGroup` 同形状（`combinator` + 递归 `rules`），收窄为单行子集。

## Properties

### combinator \{#combinator\}

```ts
combinator: 'and' | 'or';
```

Defined in: [rxio/src/entity/check-constraint.ts:98](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/check-constraint.ts#L98)

---

### rules \{#rules\}

```ts
rules: readonly (CheckRule | CheckRuleGroup)[];
```

Defined in: [rxio/src/entity/check-constraint.ts:99](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/check-constraint.ts#L99)
