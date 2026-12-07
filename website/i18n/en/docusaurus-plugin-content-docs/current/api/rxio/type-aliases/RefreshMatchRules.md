# RefreshMatchRules

```ts
type RefreshMatchRules = RefreshMatchRuleName[][];
```

Defined in: [rxio/src/repository/QueryManager.interface.ts:123](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/repository/QueryManager.interface.ts#L123)

刷新匹配规则
二维数组表示多组规则的组合，每组规则内的条件是 AND 关系，组与组之间是 OR 关系
例如：[['match_where', 'result_contains'], ['not_match_where']]
表示：(匹配查询条件 AND 结果包含) OR (不匹配查询条件)
