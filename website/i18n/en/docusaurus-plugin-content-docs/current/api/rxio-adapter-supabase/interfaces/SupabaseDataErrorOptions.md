# SupabaseDataErrorOptions

Defined in: [rxio-adapter-supabase/src/errors.ts:68](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-supabase/src/errors.ts#L68)

[SupabaseDataError](/api/rxio-adapter-supabase/classes/SupabaseDataError.md) 从数据库错误体里保留下来的字段

## Properties

### code? \{#code\}

```ts
readonly code?: string;
```

Defined in: [rxio-adapter-supabase/src/errors.ts:70](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-supabase/src/errors.ts#L70)

数据库 / PostgREST 返回的错误码，例如 SQLSTATE `42501`、`RX001`，或 PostgREST 的 `PGRST202`

---

### details? \{#details\}

```ts
readonly details?: string;
```

Defined in: [rxio-adapter-supabase/src/errors.ts:72](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-supabase/src/errors.ts#L72)

数据库错误的 `DETAIL`；rxdb 自己抛的错误（如 `RX001`）在这里放 JSON 形式的定位信息
