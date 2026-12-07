# RuntimeSqlExecutor

Defined in: [rxio-plugin-search/src/core/fts5-runtime.ts:42](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-search/src/core/fts5-runtime.ts#L42)

原子 SQL 执行接口。与 `@aiao/rxio-adapter-sqlite-core` 的
`RxDBAdapterSqliteBase.rawQuery` 形状一致。

## Methods

### rawQuery() \{#rawquery\}

```ts
rawQuery(sql, params?): Promise<{
  columns: string[];
  rows: unknown[][];
  rowsAffected: number;
}>;
```

Defined in: [rxio-plugin-search/src/core/fts5-runtime.ts:43](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-search/src/core/fts5-runtime.ts#L43)

#### Parameters

| Parameter | Type                 |
| --------- | -------------------- |
| `sql`     | `string`             |
| `params?` | readonly `unknown`[] |

#### Returns

`Promise`&lt;\{
`columns`: `string`[];
`rows`: `unknown`[][];
`rowsAffected`: `number`;
\}&gt;
