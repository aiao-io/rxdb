# AiaoRxGrantSource

```ts
type AiaoRxGrantSource = 'app' | 'remote';
```

Defined in: [packages/rx/src/grants/grant-snapshot.ts:20](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/grants/grant-snapshot.ts#L20)

授权快照的来源

- `'app'`：应用经 `rx.grants.set()` 设入（没有远端的应用、单测、演示）
- `'remote'`：远端适配器报告（如 Supabase 的 `rxdb_caller_grants()`）
