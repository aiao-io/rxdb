# buildBackfillSql()

```ts
function buildBackfillSql(plan): string;
```

Defined in: [packages/rx-plugin-search/src/core/fts5-runtime.ts:187](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-search/src/core/fts5-runtime.ts#L187)

回填 SQL：外部内容 FTS5 表用 rowid 绑定主键；stringArray 字段走 json_each 子查询。

## Parameters

| Parameter | Type                                                                   |
| --------- | ---------------------------------------------------------------------- |
| `plan`    | [`FtsInstallPlan`](/api/rx-plugin-search/interfaces/FtsInstallPlan.md) |

## Returns

`string`
