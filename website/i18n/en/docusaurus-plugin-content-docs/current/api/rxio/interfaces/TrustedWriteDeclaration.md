# TrustedWriteDeclaration

Defined in: [rxio/src/trusted-write/trusted-write-scope.ts:38](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/trusted-write/trusted-write-scope.ts#L38)

一次受信写的自报身份

## Remarks

三段与 [trustedCallsiteKey](/api/rxio/functions/trustedCallsiteKey.md) 逐字对应，因为它就是拿来查登记表的。让调用点直接报
`entrance` 反而更糟：登记表与调用点各存一份入口，改一处漏一处时没有任何东西会报错。

## Extended by

- [`ResolvedTrustedWrite`](/api/rxio/interfaces/ResolvedTrustedWrite.md)

## Properties

### file \{#file\}

```ts
readonly file: string;
```

Defined in: [rxio/src/trusted-write/trusted-write-scope.ts:47](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/trusted-write/trusted-write-scope.ts#L47)

调用点所在文件的**基名**

#### Remarks

不带包名也不带目录，与 [TRUSTED\_CALLSITE\_REGISTRY](/api/rxio/variables/TRUSTED_CALLSITE_REGISTRY.md) 的 `file` 列同构。US-025 把 9 个
调用点从 `packages/rxio/src/version/` 搬进了 `@aiao/rxio-plugin-history` 与
`@aiao/rxio-plugin-sync`，基名键正是为此：搬迁只换了目录，键一格都没动。

---

### intent \{#intent\}

```ts
readonly intent: TrustedWriteIntent;
```

Defined in: [rxio/src/trusted-write/trusted-write-scope.ts:53](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/trusted-write/trusted-write-scope.ts#L53)

调用点自报的意图

---

### symbol \{#symbol\}

```ts
readonly symbol: string;
```

Defined in: [rxio/src/trusted-write/trusted-write-scope.ts:50](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/trusted-write/trusted-write-scope.ts#L50)

发起这次写的最内层具名函数
