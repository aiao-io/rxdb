# RxDBIdentity

Defined in: [rxio/src/system/identity-binding.ts:30](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/identity-binding.ts#L30)

本地库所属的身份

## Remarks

两个字段都只在内存里使用：库里记的、库名里用的都是它们的不可逆摘要。

## Properties

### scope \{#scope\}

```ts
readonly scope: string;
```

Defined in: [rxio/src/system/identity-binding.ts:41](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/identity-binding.ts#L41)

后端标识：同一个身份在不同后端是不同的库

#### Remarks

必须与远端适配器的 `callerIdentity()` 报告的值逐字相同：核对是严格相等，不做归一化，
库名与库里的绑定也都按原文取摘要。Supabase 适配器报告的是项目 URL 的 origin（`new URL(supabaseUrl).origin`），
尾斜杠、路径段、大小写不同都算另一个后端。

#### Example

```ts
'https://project-a.supabase.co';
```

---

### subject \{#subject\}

```ts
readonly subject: string;
```

Defined in: [rxio/src/system/identity-binding.ts:49](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/identity-binding.ts#L49)

身份：未登录用 [RXIO\_ANONYMOUS\_SUBJECT](/api/rxio/variables/RXIO_ANONYMOUS_SUBJECT.md)，登录用用户 id

#### Remarks

必须与远端适配器的 `callerIdentity()` 报告的值同口径。
