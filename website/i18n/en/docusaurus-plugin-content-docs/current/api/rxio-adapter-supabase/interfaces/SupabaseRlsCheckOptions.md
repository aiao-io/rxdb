# SupabaseRlsCheckOptions

Defined in: [rxio-adapter-supabase/src/supabase.interface.ts:135](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-supabase/src/supabase.interface.ts#L135)

## Properties

### failureMode? \{#failuremode\}

```ts
failureMode?: "warn" | "throw";
```

Defined in: [rxio-adapter-supabase/src/supabase.interface.ts:140](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-supabase/src/supabase.interface.ts#L140)

检查失败时仅告警还是直接阻断连接

---

### rpcName? \{#rpcname\}

```ts
rpcName?: string;
```

Defined in: [rxio-adapter-supabase/src/supabase.interface.ts:137](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-supabase/src/supabase.interface.ts#L137)

自检使用的 RPC 名称

---

### tables? \{#tables\}

```ts
tables?: SupabaseRlsCheckTable[];
```

Defined in: [rxio-adapter-supabase/src/supabase.interface.ts:143](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-supabase/src/supabase.interface.ts#L143)

自定义要检查的表；默认从 rxdb.entities 推导
