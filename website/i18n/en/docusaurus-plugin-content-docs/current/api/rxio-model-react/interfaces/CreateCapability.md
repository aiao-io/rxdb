# CreateCapability

Defined in: [rxio-model/dist/entity-capabilities.d.ts:51](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-capabilities.d.ts#L51)

一条待建的行能不能新建，不能时的原因

## Properties

### canCreate \{#cancreate\}

```ts
readonly canCreate: boolean;
```

Defined in: [rxio-model/dist/entity-capabilities.d.ts:53](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-capabilities.d.ts#L53)

这一行可新建

---

### createReason? \{#createreason\}

```ts
readonly createReason?: CapabilityDeniedReason;
```

Defined in: [rxio-model/dist/entity-capabilities.d.ts:55](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-capabilities.d.ts#L55)

不可新建的原因；可新建时没有
