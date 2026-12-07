# ExclusionUpdateChange

Defined in: [rxio/src/system/exclusion-write-order.ts:35](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/exclusion-write-order.ts#L35)

一条更新的前后值：`patch` 是写下去的新值，`inversePatch` 是被替换的旧值（都可只含变更列）。

## Properties

### inversePatch \{#inversepatch\}

```ts
readonly inversePatch: Readonly<Record<string, unknown>> | null;
```

Defined in: [rxio/src/system/exclusion-write-order.ts:37](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/exclusion-write-order.ts#L37)

---

### patch \{#patch\}

```ts
readonly patch: Readonly<Record<string, unknown>> | null;
```

Defined in: [rxio/src/system/exclusion-write-order.ts:36](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/system/exclusion-write-order.ts#L36)
