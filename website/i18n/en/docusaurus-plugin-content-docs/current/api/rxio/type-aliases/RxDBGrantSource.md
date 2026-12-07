# RxDBGrantSource

```ts
type RxDBGrantSource = 'app' | 'remote';
```

Defined in: [rxio/src/grants/grant-snapshot.ts:20](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/grants/grant-snapshot.ts#L20)

授权快照的来源

- `'app'`：应用经 `rxdb.grants.set()` 设入（没有远端的应用、单测、演示）
- `'remote'`：远端适配器报告（如 Supabase 的 `rxdb_caller_grants()`）
