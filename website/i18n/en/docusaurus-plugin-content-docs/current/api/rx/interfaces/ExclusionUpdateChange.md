# ExclusionUpdateChange

Defined in: [rx/src/system/exclusion-write-order.ts:35](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/system/exclusion-write-order.ts#L35)

一条更新的前后值：`patch` 是写下去的新值，`inversePatch` 是被替换的旧值（都可只含变更列）。

## Properties

### inversePatch \{#inversepatch\}

```ts
readonly inversePatch: Readonly<Record<string, unknown>> | null;
```

Defined in: [rx/src/system/exclusion-write-order.ts:37](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/system/exclusion-write-order.ts#L37)

---

### patch \{#patch\}

```ts
readonly patch: Readonly<Record<string, unknown>> | null;
```

Defined in: [rx/src/system/exclusion-write-order.ts:36](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/system/exclusion-write-order.ts#L36)
