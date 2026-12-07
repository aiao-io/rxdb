# SupabaseEntitySyncInfo

Defined in: [rxio-adapter-supabase/src/supabase.interface.ts:93](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-supabase/src/supabase.interface.ts#L93)

实体在远端的同步登记（`rxdb_entity_sync_info()` 的结果，US-033）

## Properties

### bucketed \{#bucketed\}

```ts
bucketed: boolean;
```

Defined in: [rxio-adapter-supabase/src/supabase.interface.ts:104](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-supabase/src/supabase.interface.ts#L104)

业务表有 `rxdb_bucket` 列、按授权分区同步时为 `true`

---

### entity \{#entity\}

```ts
entity: string;
```

Defined in: [rxio-adapter-supabase/src/supabase.interface.ts:98](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-supabase/src/supabase.interface.ts#L98)

实体名

---

### namespace \{#namespace\}

```ts
namespace: string;
```

Defined in: [rxio-adapter-supabase/src/supabase.interface.ts:95](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-supabase/src/supabase.interface.ts#L95)

实体命名空间，即业务表所在 schema

---

### tableName \{#tablename\}

```ts
tableName: string | null;
```

Defined in: [rxio-adapter-supabase/src/supabase.interface.ts:101](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-supabase/src/supabase.interface.ts#L101)

业务表名；实体没经 `rxdb_enable_sync_for_table` 登记过时为 `null`
