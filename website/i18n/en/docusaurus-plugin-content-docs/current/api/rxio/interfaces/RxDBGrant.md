# RxDBGrant

Defined in: [rxio/src/grants/grant-snapshot.ts:31](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/grants/grant-snapshot.ts#L31)

调用者在一个作用域上的权限

## Remarks

形状与 Supabase 参考实现 `rxdb_caller_grants()` 的返回行一致：`TABLE(scope text, permissions text[])`。

## Properties

### permissions \{#permissions\}

```ts
readonly permissions: readonly string[];
```

Defined in: [rxio/src/grants/grant-snapshot.ts:35](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/grants/grant-snapshot.ts#L35)

在该作用域上的权限名，如 `['read', 'edit']`

---

### scope \{#scope\}

```ts
readonly scope: string;
```

Defined in: [rxio/src/grants/grant-snapshot.ts:33](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/grants/grant-snapshot.ts#L33)

作用域键，如 `tenant:<tenantId>`、`user:<userId>`
