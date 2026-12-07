# RxDBGrantSource

```ts
type RxDBGrantSource = 'app' | 'remote';
```

Defined in: [rxio/src/grants/grant-snapshot.ts:20](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/grants/grant-snapshot.ts#L20)

授权快照的来源

- `'app'`：应用经 `rxdb.grants.set()` 设入（没有远端的应用、单测、演示）
- `'remote'`：远端适配器报告（如 Supabase 的 `rxdb_caller_grants()`）
