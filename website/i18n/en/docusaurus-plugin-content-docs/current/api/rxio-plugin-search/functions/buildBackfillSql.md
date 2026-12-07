# buildBackfillSql()

```ts
function buildBackfillSql(plan): string;
```

Defined in: [rxio-plugin-search/src/core/fts5-runtime.ts:187](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-search/src/core/fts5-runtime.ts#L187)

回填 SQL：外部内容 FTS5 表用 rowid 绑定主键；stringArray 字段走 json_each 子查询。

## Parameters

| Parameter | Type                                                                     |
| --------- | ------------------------------------------------------------------------ |
| `plan`    | [`FtsInstallPlan`](/api/rxio-plugin-search/interfaces/FtsInstallPlan.md) |

## Returns

`string`
