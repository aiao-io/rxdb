# buildResetFtsSql()

```ts
function buildResetFtsSql(plan): string;
```

Defined in: [rxio-plugin-search/src/core/fts5-runtime.ts:181](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-search/src/core/fts5-runtime.ts#L181)

**`Internal`**

FTS5 虚拟表 reset 命令：清空索引但保留表结构。

必须用 `INSERT INTO <fts>(<fts>) VALUES('delete-all')`——FTS5 虚拟表不支持
普通的 `DELETE FROM <fts>`（external-content 模式下会抛错），且没有 UNIQUE 约束，
不能依赖 `INSERT OR IGNORE` 去重。

## Parameters

| Parameter | Type                                                                     |
| --------- | ------------------------------------------------------------------------ |
| `plan`    | [`FtsInstallPlan`](/api/rxio-plugin-search/interfaces/FtsInstallPlan.md) |

## Returns

`string`
