# UIRuleWithWhere

```ts
type UIRuleWithWhere = UIRule & object;
```

Defined in: [rxio-model-vue/src/query-builder/query-rule/query-rule-types.ts:9](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model-vue/src/query-builder/query-rule/query-rule-types.ts#L9)

带 where 子查询的 UI 规则（exists / notExists 规则的形状）。

SFC 无法导出符号，拆到本模块（对齐 React 侧 `query-rule.tsx` 的
`export type UIRuleWithWhere` / Angular 侧 `QueryRuleComponent` 同名导出）。

## Type Declaration

### where?

```ts
where?: QueryBuilderRuleGroup<Record<string, unknown>>;
```
