# buildBackfillSql()

```ts
function buildBackfillSql(plan): string;
```

Defined in: [rxio-plugin-search/src/core/fts5-runtime.ts:187](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/src/core/fts5-runtime.ts#L187)

回填 SQL：外部内容 FTS5 表用 rowid 绑定主键；stringArray 字段走 json_each 子查询。

## Parameters

| Parameter | Type                                                                     |
| --------- | ------------------------------------------------------------------------ |
| `plan`    | [`FtsInstallPlan`](/api/rxio-plugin-search/interfaces/FtsInstallPlan.md) |

## Returns

`string`
