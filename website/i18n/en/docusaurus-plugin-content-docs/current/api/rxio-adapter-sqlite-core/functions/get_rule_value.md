# get_rule_value()

```ts
function get_rule_value(rule): string;
```

Defined in: [rxio-adapter-sqlite-core/src/query/query\_sql.utils.ts:323](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/query/query_sql.utils.ts#L323)

获取规则值的 SQL 表示

## Parameters

| Parameter | Type             | Description |
| --------- | ---------------- | ----------- |
| `rule`    | `QueryRuleValue` | 规则对象    |

## Returns

`string`

SQL 值字符串

## Remarks

子串类操作符不在这里拼模式串 —— 它们的值原样返回字面量，`%` `_` 由
[build\_substring\_condition](/api/rxio-adapter-sqlite-core/functions/build_substring_condition.md) 当普通字符处理（SQLC-007）。
