# CreateCapability

Defined in: [rxio-model/src/entity-capabilities.ts:76](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/entity-capabilities.ts#L76)

一条待建的行能不能新建，不能时的原因

## Properties

### canCreate \{#cancreate\}

```ts
readonly canCreate: boolean;
```

Defined in: [rxio-model/src/entity-capabilities.ts:78](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/entity-capabilities.ts#L78)

这一行可新建

---

### createReason? \{#createreason\}

```ts
readonly createReason?: CapabilityDeniedReason;
```

Defined in: [rxio-model/src/entity-capabilities.ts:80](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/entity-capabilities.ts#L80)

不可新建的原因；可新建时没有
